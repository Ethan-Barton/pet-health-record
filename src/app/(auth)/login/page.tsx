import type { Metadata } from "next";
import Link from "next/link";
import { logIn } from "@/app/actions/auth";
import { ActionForm, TextField } from "@/components/form";
import { DemoButton } from "@/components/demo-button";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Log in</h1>
      <p className="mt-1 mb-6 text-sm text-stone-500">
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
        <p className="text-right text-sm">
          <Link href="/forgot-password" className="text-brand-700 hover:underline">
            Forgot your password?
          </Link>
        </p>
      </ActionForm>
      <div className="mt-6 border-t border-stone-200 pt-6 text-center">
        <p className="mb-3 text-sm text-stone-500">Just looking?</p>
        <DemoButton className="w-full" />
      </div>
    </>
  );
}
