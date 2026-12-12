import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { generateToken, hashToken } from "./tokens";

export const SESSION_COOKIE = "session";
const DAY_MS = 24 * 60 * 60 * 1000;
export const SESSION_DAYS = 30;
// Sessions slide: any use in the last half of the window pushes expiry out again.
const RENEW_WITHIN_MS = (SESSION_DAYS / 2) * DAY_MS;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  isDemo: boolean;
  remindersEnabled: boolean;
};

export async function createSession(userId: string): Promise<void> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY_MS);
  await db.session.create({ data: { id: hashToken(token), userId, expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Looks up the session for a cookie token, renewing it when it's past halfway. */
export async function validateSessionToken(token: string): Promise<SessionUser | null> {
  const id = hashToken(token);
  const session = await db.session.findUnique({
    where: { id },
    select: {
      expiresAt: true,
      user: {
        select: { id: true, email: true, name: true, isDemo: true, remindersEnabled: true },
      },
    },
  });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() <= now) {
    await db.session.delete({ where: { id } }).catch(() => {});
    return null;
  }
  if (session.expiresAt.getTime() - now < RENEW_WITHIN_MS) {
    await db.session.update({
      where: { id },
      data: { expiresAt: new Date(now + SESSION_DAYS * DAY_MS) },
    });
  }
  return session.user;
}

/** Deletes the current session row and clears the cookie. */
export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { id: hashToken(token) } });
  }
  store.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId: string): Promise<void> {
  await db.session.deleteMany({ where: { userId } });
}
