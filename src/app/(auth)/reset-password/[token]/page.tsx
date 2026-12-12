import type { Metadata } from "next";
import { Suspense } from "react";
import { resetPassword } from "@/app/actions/auth";
import { ActionForm, TextField } from "@/components/form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage({ params }: PageProps<"/reset-password/[token]">) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mt-2 mb-8 text-sm text-stone-500">This also signs you out on other devices.</p>
      <Suspense>
        <ResetForm params={params} />
      </Suspense>
    </>
  );
}

async function ResetForm({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <ActionForm
      action={resetPassword.bind(null, token)}
      submitLabel="Save password"
      submitClassName="w-full"
    >
      <TextField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters."
      />
      <TextField
        name="confirm"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
      />
    </ActionForm>
  );
}
