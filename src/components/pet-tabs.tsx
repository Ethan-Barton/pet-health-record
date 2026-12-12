"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkIcon, PillIcon, ScaleIcon, StethoscopeIcon, SyringeIcon } from "./icons";
import { PawIcon } from "./logo";
import { cx } from "./ui";

const tabs = [
  { href: "", label: "Overview", Icon: PawIcon },
  { href: "/weight", label: "Weight", Icon: ScaleIcon },
  { href: "/vaccinations", label: "Vaccinations", Icon: SyringeIcon },
  { href: "/medications", label: "Medications", Icon: PillIcon },
  { href: "/visits", label: "Vet visits", Icon: StethoscopeIcon },
  { href: "/sharing", label: "Sharing", Icon: LinkIcon },
] as const;

/** Folder-divider tabs: the active one is the same paper as the page beneath it. */
export function PetTabs({ petId }: { petId: string }) {
  const pathname = usePathname();
  const base = `/pets/${petId}`;
  return (
    <nav
      className="-mb-px flex [scrollbar-width:none] gap-1 overflow-x-auto px-1"
      aria-label="Pet record sections"
    >
      {tabs.map(({ href: suffix, label, Icon }) => {
        const href = `${base}${suffix}`;
        const active = suffix === "" ? pathname === base : pathname.startsWith(href);
        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "inline-flex items-center gap-2 rounded-t-md border border-b-0 px-3.5 pt-2 pb-2.5 text-sm font-medium whitespace-nowrap transition",
              active
                ? "bg-canvas border-stone-300 text-stone-900"
                : "border-transparent text-stone-500 hover:bg-stone-100 hover:text-stone-800",
            )}
          >
            <Icon className={cx("size-4", active ? "text-brand-600" : "text-stone-400")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
