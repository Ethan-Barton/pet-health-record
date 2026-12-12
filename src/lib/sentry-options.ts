import type { ErrorEvent, NodeOptions } from "@sentry/nextjs";

/**
 * Pet records are health data, and share links are bearer tokens in the URL.
 * Collect no user info, cookies, bodies or query strings, and replace share and
 * reset tokens in URLs before an event leaves the app.
 */
export const dataCollection: NodeOptions["dataCollection"] = {
  userInfo: false,
  cookies: false,
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  stackFrameVariables: false,
};

const TOKEN_PATHS = /\/(share|reset-password)\/[A-Za-z0-9_-]+/g;

export function scrubUrl(url: string): string {
  return url.replace(TOKEN_PATHS, "/$1/[token]");
}

export function beforeSend(event: ErrorEvent): ErrorEvent {
  if (event.request?.url) event.request.url = scrubUrl(event.request.url);
  if (event.transaction) event.transaction = scrubUrl(event.transaction);
  return event;
}
