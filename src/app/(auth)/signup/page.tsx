import type { Metadata } from "next";
import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { ActionForm, TextField } from "@/components/form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-2 mb-8 text-sm text-stone-500">
        Already have one?{" "}
        <Link href="/login" className="text-brand-700 font-medium hover:underline">
          Log in
        </Link>
      </p>
      <ActionForm action={signUp} submitLabel="Create account" submitClassName="w-full">
        <TextField name="name" label="Your name" autoComplete="name" required />
        <TextField name="email" label="Email" type="email" autoComplete="email" required />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 10 characters."
          required
        />
      </ActionForm>
    </>
  );
}
