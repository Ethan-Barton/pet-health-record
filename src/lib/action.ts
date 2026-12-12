import "server-only";
import * as Sentry from "@sentry/nextjs";
import { unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { DemoReadOnlyError } from "./auth/current-user";
import { fieldErrorsOf, formToObject, type FormState } from "./validation";
import type { z } from "zod";

/**
 * Shared Server Action plumbing: validates FormData with a Zod schema, returns
 * field errors (with the submitted values, so the form keeps them), and turns
 * thrown errors into a message instead of an error page. Framework control flow
 * (redirect, notFound) is rethrown untouched.
 */
export async function handleForm<S extends z.ZodType>(
  formData: FormData,
  schema: S,
  run: (data: z.output<S>) => Promise<FormState | void>,
): Promise<FormState> {
  const values = formToObject(formData);
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values: withoutSecrets(values) };
  }
  try {
    return (await run(parsed.data)) ?? { ok: true };
  } catch (error) {
    unstable_rethrow(error);
    return { error: messageFor(error), values: withoutSecrets(values) };
  }
}

/** For buttons with no form fields (delete, revoke). */
export async function handleAction(run: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await run()) ?? { ok: true };
  } catch (error) {
    unstable_rethrow(error);
    return { error: messageFor(error) };
  }
}

function messageFor(error: unknown): string {
  if (error instanceof DemoReadOnlyError) return error.message;
  if (error instanceof UserFacingError) return error.message;
  // Unexpected errors are turned into a friendly message here, so they never
  // reach onRequestError: report them explicitly.
  console.error(error);
  Sentry.captureException(error);
  return "Something went wrong. Please try again.";
}

/** Errors whose message is safe to show to the user. */
export class UserFacingError extends Error {}

const SECRET_FIELDS = new Set(["password", "confirm"]);

/** Submitted values are echoed back to refill the form, minus passwords. */
function withoutSecrets(values: Record<string, string>) {
  return Object.fromEntries(Object.entries(values).filter(([key]) => !SECRET_FIELDS.has(key)));
}

/** Pages read straight from the database, so a write just refreshes the pet pages. */
export function revalidatePets() {
  revalidatePath("/pets", "layout");
}
