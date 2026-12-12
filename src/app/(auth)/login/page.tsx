import type { Metadata } from "next";
import Link from "next/link";
import { logIn } from "@/app/actions/auth";
import { ActionForm, TextField } from "@/components/form";
import { DemoButton } from "@/components/demo-button";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Log in</h1>
      <p className="mt-2 mb-8 text-sm text-stone-500">
        New here?{" "}
        <Link href="/signup" className="text-brand-700 font-medium hover:underline">
          Create an account
        </Link>
      </p>
      <ActionForm action={logIn} submitLabel="Log in" submitClassName="w-full">
        <TextField name="email" label="Email" type="email" autoComplete="email" required />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
        />
        <p className="-mt-1 text-right text-sm">
          <Link href="/forgot-password" className="text-brand-700 hover:underline">
            Forgot your password?
          </Link>
        </p>
      </ActionForm>
      <div className="mt-8">
        <div className="mb-4 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-stone-200" />
          Just looking?
          <span className="h-px flex-1 bg-stone-200" />
        </div>
        <DemoButton className="w-full" />
      </div>
    </>
  );
}
