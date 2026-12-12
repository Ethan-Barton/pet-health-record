import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "@/app/actions/auth";
import { ActionForm, TextField } from "@/components/form";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Reset your password</h1>
      <p className="mt-2 mb-8 text-sm text-stone-500">
        We&apos;ll email you a link to choose a new one.
      </p>
      <ActionForm
        action={requestPasswordReset}
        submitLabel="Send reset link"
        submitClassName="w-full"
      >
        <TextField name="email" label="Email" type="email" autoComplete="email" required />
      </ActionForm>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="text-brand-700 hover:underline">
          Back to log in
        </Link>
      </p>
    </>
  );
}
