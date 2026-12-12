import { createHash, randomBytes } from "node:crypto";

/** 256 bits of randomness, URL-safe. Used for session, reset and share tokens. */
export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Tokens are stored hashed so a database leak can't be replayed. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
