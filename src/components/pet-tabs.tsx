"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui";

const tabs = [
  { href: "", label: "Overview" },
  { href: "/weight", label: "Weight" },
  { href: "/vaccinations", label: "Vaccinations" },
  { href: "/medications", label: "Medications" },
  { href: "/visits", label: "Vet visits" },
  { href: "/sharing", label: "Sharing" },
];

export function PetTabs({ petId }: { petId: string }) {
  const pathname = usePathname();
  const base = `/pets/${petId}`;
  return (
    <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Pet record sections">
      {tabs.map((tab) => {
        const href = `${base}${tab.href}`;
        const active = tab.href === "" ? pathname === base : pathname.startsWith(href);
        return (
          <Link
            key={tab.label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition",
              active
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-800",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
