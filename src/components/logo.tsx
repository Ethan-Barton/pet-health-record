import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { cx } from "./ui";

export function PawIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <ellipse cx="6.2" cy="9.2" rx="2.1" ry="2.6" />
      <ellipse cx="10" cy="5.6" rx="2.1" ry="2.7" />
      <ellipse cx="14.4" cy="5.6" rx="2.1" ry="2.7" />
      <ellipse cx="18" cy="9.4" rx="2.1" ry="2.6" />
      <path d="M12.2 11.2c-2.9 0-6.1 3.6-6.1 6.2 0 1.8 1.4 2.8 3 2.8 1.2 0 2-.6 3.1-.6s1.9.6 3.1.6c1.6 0 3-1 3-2.8 0-2.6-3.2-6.2-6.1-6.2Z" />
    </svg>
  );
}

/** The cover emblem: a gilt paw on passport green. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "passport-cover text-accent-200 grid size-8 shrink-0 place-items-center rounded-md ring-1 ring-black/10",
        className,
      )}
    >
      <PawIcon className="size-[18px]" />
    </span>
  );
}

export function Logo({
  href = "/",
  inverted = false,
  compact = false,
}: {
  href?: string;
  inverted?: boolean;
  /** Show only the mark on small screens. */
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cx(
        "font-display flex items-center gap-2.5 text-lg font-medium tracking-tight",
        inverted ? "text-accent-100" : "text-stone-900",
      )}
    >
      <LogoMark className={inverted ? "ring-accent-200/40" : undefined} />
      <span className={compact ? "sr-only sm:not-sr-only" : "whitespace-nowrap"}>{SITE_NAME}</span>
    </Link>
  );
}
