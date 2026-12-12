"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cx } from "./ui";

/** Header navigation link, underlined in ink on its own section. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "px-2.5 py-1.5 text-sm font-medium underline-offset-[6px] transition",
        active
          ? "decoration-brand-600 text-stone-900 underline decoration-2"
          : "text-stone-500 hover:text-stone-900",
      )}
    >
      {children}
    </Link>
  );
}
