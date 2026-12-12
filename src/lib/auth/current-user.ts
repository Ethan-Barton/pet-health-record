import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, validateSessionToken, type SessionUser } from "./session";

/**
 * The signed-in user, or null. `use cache: private` keeps the result per
 * browser (never in a shared server cache), which lets the router prefetch
 * signed-in pages. Server Actions still re-check it on every write.
 */
async function readSessionUser(): Promise<SessionUser | null> {
  "use cache: private";
  cacheLife({ stale: 60 });
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return validateSessionToken(token);
}

/** Deduplicated per request with React's cache(). */
export const getCurrentUser = cache(readSessionUser);

/** For pages and actions that need a user: redirects to /login otherwise. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export class DemoReadOnlyError extends Error {
  constructor() {
    super("The demo account is read-only. Create a free account to add your own pets.");
  }
}

/** For every write: a signed-in user who isn't the shared demo account. */
export async function requireWriter(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.isDemo) throw new DemoReadOnlyError();
  return user;
}
