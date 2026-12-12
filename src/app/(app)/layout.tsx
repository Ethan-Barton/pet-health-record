import Link from "next/link";
import { Suspense } from "react";
import { logOut } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { SubmitButton } from "@/components/form";
import { Skeleton } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/current-user";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-6">
            <Logo href="/pets" />
            <nav className="hidden items-center gap-1 text-sm sm:flex">
              <Link
                href="/pets"
                className="rounded-md px-2.5 py-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              >
                Pets
              </Link>
              <Link
                href="/settings"
                className="rounded-md px-2.5 py-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              >
                Settings
              </Link>
            </nav>
          </div>
          <Suspense fallback={<Skeleton className="h-8 w-40" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <Suspense>
        <DemoBanner />
      </Suspense>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="hidden text-stone-600 md:inline">{user.email}</span>
      <form action={logOut}>
        <SubmitButton variant="secondary" pendingLabel="Logging out…" className="px-3 py-1.5">
          Log out
        </SubmitButton>
      </form>
    </div>
  );
}

async function DemoBanner() {
  const user = await getCurrentUser();
  if (!user?.isDemo) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <p className="mx-auto max-w-5xl px-6 py-2 text-sm text-amber-900">
        You&apos;re exploring the read-only demo.{" "}
        <Link href="/signup" className="font-medium underline">
          Create a free account
        </Link>{" "}
        to keep records for your own pets.
      </p>
    </div>
  );
}
