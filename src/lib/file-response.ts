import "server-only";
import { NextResponse } from "next/server";
import { storage } from "./storage";

/** Redirects to a short-lived signed URL. Responses are private and never cached. */
export async function redirectToFile(
  request: Request,
  file: { key: string; fileName: string; contentType: string },
) {
  const url = await storage().createDownloadUrl(file.key, file.fileName, file.contentType);
  const response = NextResponse.redirect(new URL(url, request.url), 302);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export function notFoundResponse() {
  return new NextResponse("Not found", { status: 404 });
}
