import { NextResponse, type NextRequest } from "next/server";
import { readLocalFile, verifyLocalSignature, writeLocalFile } from "@/lib/storage";
import { STORAGE_KEY_PATTERN } from "@/lib/uploads";

/**
 * Local stand-in for an S3 bucket, used when STORAGE_DRIVER isn't "s3". It
 * accepts only requests signed by lib/storage.ts, mirroring presigned URLs.
 */

function enabled() {
  return process.env.STORAGE_DRIVER !== "s3";
}

async function keyFrom(ctx: RouteContext<"/api/uploads/local/[...key]">) {
  const key = (await ctx.params).key.join("/");
  return STORAGE_KEY_PATTERN.test(key) ? key : null;
}

function expired(exp: string | null) {
  return !exp || Number(exp) < Date.now() / 1000;
}

export async function PUT(request: NextRequest, ctx: RouteContext<"/api/uploads/local/[...key]">) {
  const key = await keyFrom(ctx);
  const params = request.nextUrl.searchParams;
  const [exp, ct, size, sig] = ["exp", "ct", "size", "sig"].map((name) => params.get(name));
  if (!enabled() || !key || !ct || !size || !sig || expired(exp)) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  if (!verifyLocalSignature(["PUT", key, exp!, ct, size], sig)) {
    return new NextResponse("Bad signature", { status: 403 });
  }
  if (request.headers.get("content-type") !== ct) {
    return new NextResponse("Content type mismatch", { status: 400 });
  }
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length !== Number(size)) {
    return new NextResponse("Size mismatch", { status: 400 });
  }
  await writeLocalFile(key, body);
  return new NextResponse(null, { status: 200 });
}

export async function GET(request: NextRequest, ctx: RouteContext<"/api/uploads/local/[...key]">) {
  const key = await keyFrom(ctx);
  const params = request.nextUrl.searchParams;
  const [exp, ct, name, sig] = ["exp", "ct", "name", "sig"].map((p) => params.get(p));
  if (!enabled() || !key || !ct || name === null || !sig || expired(exp)) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  if (!verifyLocalSignature(["GET", key, exp!, ct, name], sig)) {
    return new NextResponse("Bad signature", { status: 403 });
  }
  try {
    const data = await readLocalFile(key);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": ct,
        "Content-Disposition": `inline; filename="${name.replace(/[^\x20-\x7e]|["\\]/g, "_")}"`,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
