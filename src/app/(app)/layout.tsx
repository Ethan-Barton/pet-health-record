import Link from "next/link";
import { Suspense } from "react";
import { logOut } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { SubmitButton } from "@/components/form";
import { Skeleton } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/current-user";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-canvas/90 sticky top-0 z-20 border-b border-stone-300 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-6">
            <Logo href="/pets" compact />
            <nav aria-label="Main" className="flex items-center gap-1">
              {/* The active state reads the URL, which is only known at request time. */}
              <Suspense fallback={<StaticNav />}>
                <NavLink href="/pets">Pets</NavLink>
                <NavLink href="/settings">Settings</NavLink>
              </Suspense>
            </nav>
          </div>
          <Suspense fallback={<Skeleton className="h-9 w-40" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <Suspense>
        <DemoBanner />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}

function StaticNav() {
  return (
    <>
      {[
        ["/pets", "Pets"],
        ["/settings", "Settings"],
      ].map(([href, label]) => (
        <Link key={href} href={href} className="px-2.5 py-1.5 text-sm font-medium text-stone-500">
          {label}
        </Link>
      ))}
    </>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null;
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="hidden items-center gap-2.5 md:flex">
        <span
          aria-hidden="true"
          className="passport-cover text-accent-200 font-display grid size-8 place-items-center rounded-full text-sm"
        >
          {initial}
        </span>
        <span className="max-w-48 truncate font-mono text-xs text-stone-600">{user.email}</span>
      </div>
      <form action={logOut}>
        <SubmitButton variant="ghost" pendingLabel="Logging out…" className="px-3 py-1.5">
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
    <div className="border-b border-amber-200 bg-amber-50/80">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm text-amber-900 sm:px-6">
        <span className="label-mono -rotate-2 rounded-[3px] border-[1.5px] border-amber-500 px-1.5 text-amber-700">
          Specimen
        </span>
        <span>
          You&apos;re exploring the read-only demo.{" "}
          <Link href="/signup" className="font-semibold underline underline-offset-2">
            Create a free account
          </Link>{" "}
          to keep records for your own pets.
        </span>
      </p>
    </div>
  );
}
