import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "session";
const SESSION_DAYS = 30;

/**
 * Optimistic check only: bounce signed-out visitors before rendering. The real
 * check (is this session valid, does this user own this pet) happens next to the
 * data in every page and Server Action.
 *
 * On GET it also pushes the cookie's expiry forward, matching the sliding
 * expiry the server applies to the session row.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    const login = new URL("/login", request.url);
    return NextResponse.redirect(login);
  }

  const response = NextResponse.next();
  if (request.method === "GET") {
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 24 * 60 * 60,
    });
  }
  return response;
}

export const config = {
  matcher: ["/pets/:path*", "/settings/:path*"],
};
