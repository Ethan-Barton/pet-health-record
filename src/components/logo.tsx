import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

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

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 font-semibold tracking-tight text-stone-900"
    >
      <span className="bg-brand-600 grid size-8 place-items-center rounded-lg text-white">
        <PawIcon className="size-5" />
      </span>
      {SITE_NAME}
    </Link>
  );
}
