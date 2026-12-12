import "server-only";
import { io } from "next/cache";
import { db } from "./db";
import { shareLinkStatus } from "./share";

/** Resolves a share token to its pet id, only while the link is active. */
export async function getActiveShare(token: string) {
  await io();
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) return null;
  const link = await db.shareLink.findUnique({
    where: { token },
    select: { id: true, petId: true, expiresAt: true, revokedAt: true },
  });
  if (!link || shareLinkStatus(link) !== "active") return null;
  return link;
}
