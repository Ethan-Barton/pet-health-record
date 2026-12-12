import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { generateToken } from "./auth/tokens";
import { STORAGE_KEY_PATTERN } from "./uploads";

/**
 * Files go straight from the browser to storage with a short-lived signed URL,
 * so uploads never pass through (or time out) the app server. In production that
 * is S3 or Cloudflare R2; locally a signed route handler stands in for the bucket,
 * so the browser code is identical in both.
 */
type Storage = {
  createUploadUrl(key: string, contentType: string, size: number): Promise<string>;
  createDownloadUrl(key: string, fileName: string, contentType: string): Promise<string>;
  getSize(key: string): Promise<number | null>;
  remove(key: string): Promise<void>;
};

const URL_TTL_SECONDS = 5 * 60;

export function newStorageKey(scope: "visits" | "pets", ownerId: string): string {
  return `${scope}/${ownerId}/${generateToken().slice(0, 32)}`;
}

function assertKey(key: string) {
  if (!STORAGE_KEY_PATTERN.test(key)) throw new Error("Invalid storage key");
}

function contentDisposition(fileName: string) {
  const ascii = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

// ---------- S3 / R2 ----------

function s3Storage(): Storage {
  const bucket = process.env.S3_BUCKET;
  if (!bucket) throw new Error("S3_BUCKET is required when STORAGE_DRIVER=s3");
  const client = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
    },
  });

  return {
    async createUploadUrl(key, contentType, size) {
      assertKey(key);
      // Signing ContentLength and ContentType means the bucket rejects any
      // upload that doesn't match what the server validated.
      return getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          ContentType: contentType,
          ContentLength: size,
        }),
        {
          expiresIn: URL_TTL_SECONDS,
          signableHeaders: new Set(["content-type", "content-length"]),
        },
      );
    },
    async createDownloadUrl(key, fileName, contentType) {
      assertKey(key);
      return getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ResponseContentDisposition: contentDisposition(fileName),
          ResponseContentType: contentType,
        }),
        { expiresIn: URL_TTL_SECONDS },
      );
    },
    async getSize(key) {
      assertKey(key);
      try {
        const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
        return head.ContentLength ?? null;
      } catch {
        return null;
      }
    },
    async remove(key) {
      assertKey(key);
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}

// ---------- Local disk (development) ----------

const LOCAL_ROOT = path.join(process.cwd(), ".uploads");

function localSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for local uploads");
  return secret;
}

export function signLocal(parts: string[]): string {
  return createHmac("sha256", localSecret()).update(parts.join("\n")).digest("base64url");
}

export function verifyLocalSignature(parts: string[], signature: string): boolean {
  const expected = Buffer.from(signLocal(parts));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function localPath(key: string): string {
  assertKey(key);
  return path.join(LOCAL_ROOT, ...key.split("/"));
}

function localStorage(): Storage {
  const expiry = () => String(Math.floor(Date.now() / 1000) + URL_TTL_SECONDS);

  return {
    async createUploadUrl(key, contentType, size) {
      assertKey(key);
      const exp = expiry();
      const sig = signLocal(["PUT", key, exp, contentType, String(size)]);
      const params = new URLSearchParams({ exp, ct: contentType, size: String(size), sig });
      return `/api/uploads/local/${key}?${params}`;
    },
    async createDownloadUrl(key, fileName, contentType) {
      assertKey(key);
      const exp = expiry();
      const sig = signLocal(["GET", key, exp, contentType, fileName]);
      const params = new URLSearchParams({ exp, ct: contentType, name: fileName, sig });
      return `/api/uploads/local/${key}?${params}`;
    },
    async getSize(key) {
      try {
        return (await stat(localPath(key))).size;
      } catch {
        return null;
      }
    },
    async remove(key) {
      await rm(localPath(key), { force: true });
    },
  };
}

export async function writeLocalFile(key: string, data: Buffer): Promise<void> {
  const file = localPath(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
}

export async function readLocalFile(key: string): Promise<Buffer> {
  return readFile(localPath(key));
}

let instance: Storage | null = null;

export function storage(): Storage {
  instance ??= process.env.STORAGE_DRIVER === "s3" ? s3Storage() : localStorage();
  return instance;
}
