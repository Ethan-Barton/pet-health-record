import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ChevronRightIcon, PencilIcon } from "./icons";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap transition duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:translate-y-px disabled:pointer-events-none disabled:opacity-60";

export const buttonStyles = {
  primary: `${buttonBase} bg-brand-700 text-sheet shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] hover:bg-brand-800`,
  secondary: `${buttonBase} bg-sheet text-stone-900 ring-1 ring-stone-400/80 ring-inset hover:bg-stone-50 hover:ring-stone-500`,
  ghost: `${buttonBase} text-stone-600 hover:bg-stone-900/5 hover:text-stone-900`,
  danger: `${buttonBase} text-red-700 hover:bg-red-50`,
} as const;

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof buttonStyles }) {
  return <Link className={cx(buttonStyles[variant], className)} {...props} />;
}

/** A page of the booklet. */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cx(
        "bg-sheet shadow-card rounded-lg border border-stone-300/80 p-5 sm:p-6",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  title,
  action,
  description,
  icon,
}: {
  title: string;
  action?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-stone-300 pb-3">
      <div className="min-w-0">
        <h2 className="font-display flex items-center gap-2 text-xl font-medium tracking-tight text-stone-900">
          {icon ? <span className="text-brand-600 shrink-0">{icon}</span> : null}
          {title}
        </h2>
        {description ? <p className="mt-1 text-sm text-stone-500">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** A small typewriter link used in card headers ("Manage", "All visits"). */
export function CardLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cx(
        "label-mono text-brand-700 hover:text-brand-900 decoration-brand-300 mt-1.5 underline underline-offset-4 transition hover:decoration-current",
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  );
}

const stampTones = {
  neutral: "text-stone-500 border-stone-400",
  green: "text-brand-600 border-brand-500",
  amber: "text-amber-700 border-amber-500",
  red: "text-red-600 border-red-500",
} as const;

/** A status rubber stamp: inked outline, typewriter caps, a slight tilt. */
export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof stampTones;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "label-mono inline-flex shrink-0 -rotate-2 items-center rounded-[3px] border-[1.5px] px-1.5 py-px leading-4 font-medium whitespace-nowrap mix-blend-multiply",
        stampTones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  children,
  icon,
}: {
  title: string;
  children?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-md border border-dashed border-stone-300 px-4 py-10 text-center">
      {icon ? <span className="mx-auto mb-3 block w-fit text-stone-400">{icon}</span> : null}
      <p className="font-display text-lg text-stone-700 italic">{title}</p>
      {children ? <div className="mt-1 text-sm text-stone-500">{children}</div> : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
  eyebrow,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="label-mono mb-2 text-stone-500">{eyebrow}</p> : null}
        <h1 className="font-display text-4xl font-medium tracking-tight text-stone-900">{title}</h1>
        {description ? <p className="mt-2 text-stone-600">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** The "Edit or delete" fold-out under a record. */
export function EditDisclosure({ children }: { children: ReactNode }) {
  return (
    <details className="group mt-2 text-sm">
      <summary className="label-mono hover:text-brand-700 inline-flex cursor-pointer list-none items-center gap-1.5 py-1 text-stone-500 transition select-none [&::-webkit-details-marker]:hidden">
        <PencilIcon className="size-3" />
        Edit or delete
        <ChevronRightIcon className="size-3 transition group-open:rotate-90" />
      </summary>
      <div className="mt-3 rounded-md border border-stone-300 bg-stone-50/70 p-4">{children}</div>
    </details>
  );
}

/** An outlined icon that leads a list row, inked in its status colour. */
export function RowIcon({
  children,
  tone = "brand",
}: {
  children: ReactNode;
  tone?: "brand" | "amber" | "red" | "muted";
}) {
  const tones = {
    brand: "text-brand-600 border-brand-300",
    amber: "text-amber-700 border-amber-200",
    red: "text-red-600 border-red-200",
    muted: "text-stone-400 border-stone-300",
  };
  return (
    <span
      className={cx(
        "grid size-9 shrink-0 place-items-center rounded-full border border-dashed",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-lg bg-stone-300/40", className)} />;
}

/** Passport-style fields: a typewriter caption over a typed value. */
export function DefinitionList({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="border-b border-dotted border-stone-300 pb-2">
          <dt className="label-mono text-stone-500">{label}</dt>
          <dd className="mt-1 font-mono text-[0.9rem] text-stone-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
