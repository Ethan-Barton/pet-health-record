import * as Sentry from "@sentry/nextjs";
import { beforeSend, dataCollection } from "@/lib/sentry-options";

/** Server-side error monitoring. A no-op unless SENTRY_DSN is set. */
export async function register() {
  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
      tracesSampleRate: 0.1,
      dataCollection,
      beforeSend,
    });
  }
}

// Reports errors thrown while rendering pages, route handlers and Server Actions.
export const onRequestError = Sentry.captureRequestError;
