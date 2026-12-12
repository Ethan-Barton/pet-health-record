import type { ReactNode } from "react";
import { DemoButton } from "@/components/demo-button";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { Logo, LogoMark, PawIcon } from "@/components/logo";
import { ButtonLink, cx } from "@/components/ui";
import { SITE_DESCRIPTION } from "@/lib/site";

const pages = [
  {
    title: "Vaccinations",
    body: "Log a dose from the certificate. Each vaccine is stamped current, due soon or overdue from its latest dose.",
  },
  {
    title: "Medications",
    body: "Monthly preventatives and twice-daily courses, with the next dose worked out for you.",
  },
  {
    title: "Weight",
    body: "A trend line that makes slow gains and losses obvious long before the next check-up.",
  },
  {
    title: "Vet visits",
    body: "Reasons, notes, and the PDFs and photos that go with them, in place of a drawer of discharge sheets.",
  },
  {
    title: "Reminders",
    body: "One email a week before a booster or a monthly dose, so nothing lapses quietly.",
  },
  {
    title: "Sharing",
    body: "A read-only link for the vet or sitter that expires on its own and can be revoked at any time.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo compact />
        <nav className="flex items-center gap-1 sm:gap-2">
          <ButtonLink href="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink href="/signup">Sign up</ButtonLink>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-4 pt-10 pb-24 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:pt-16">
          <div className="min-w-0">
            <p className="label-mono text-brand-700 flex items-center gap-2">
              <span className="bg-brand-600 h-px w-8" />
              Issued free to every pet
            </p>
            <h1 className="font-display mt-6 text-5xl leading-[1.02] font-medium tracking-tight text-balance text-stone-900 sm:text-6xl">
              Your pet&apos;s health history, <em className="text-brand-700 font-normal">ready</em>{" "}
              when the vet asks.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-pretty text-stone-600">{SITE_DESCRIPTION}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/signup" className="px-5 py-3 text-base">
                Create a free account
                <ArrowRightIcon className="size-4" />
              </ButtonLink>
              <DemoButton className="px-5 py-3 text-base" />
            </div>
            <ul className="label-mono mt-8 flex flex-wrap gap-x-6 gap-y-2 text-stone-500">
              {["No credit card", "Read-only demo", "Delete any time"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckIcon className="text-brand-600 size-3.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <OpenPassport />
        </section>

        {/* What's inside */}
        <section className="bg-sheet border-y border-stone-300">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[18rem_1fr] lg:py-24">
            <div>
              <p className="label-mono text-stone-500">Contents</p>
              <h2 className="font-display mt-3 text-4xl font-medium tracking-tight text-balance">
                Everything the vet asks for, on one page each.
              </h2>
            </div>
            <ol className="grid gap-x-10 sm:grid-cols-2">
              {pages.map((page, index) => (
                <li key={page.title} className="border-t border-dashed border-stone-300 py-6">
                  <p className="flex items-baseline gap-3">
                    <span className="label-mono text-brand-600">
                      P.{String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-2xl font-medium">{page.title}</span>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{page.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Closing call to action, on the passport cover */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="passport-cover relative overflow-hidden rounded-l-md rounded-r-2xl px-6 py-14 text-center shadow-[inset_10px_0_0_rgb(0_0_0/0.25)] sm:px-12">
            <span className="border-accent-300/60 text-accent-200 mx-auto grid size-16 place-items-center rounded-full border-2 border-double">
              <PawIcon className="size-8" />
            </span>
            <h2 className="font-display text-accent-100 mx-auto mt-6 max-w-2xl text-4xl font-medium tracking-tight text-balance">
              Leaf through a full record before you start your own.
            </h2>
            <p className="text-brand-100/80 mx-auto mt-4 max-w-xl">
              The demo has three pets with lived-in histories: an overdue booster, a weight trend,
              vet visits and a live share link.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <DemoButton
                label="Explore the demo"
                className="bg-accent-200! text-brand-900! hover:bg-accent-100! px-5 py-3 text-base ring-0!"
              />
              <ButtonLink
                href="/signup"
                variant="ghost"
                className="text-accent-100! ring-accent-200/40 px-5 py-3 text-base ring-1 hover:bg-white/10! hover:text-white!"
              >
                Create a free account
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-300">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-stone-500 sm:px-6">
          <span className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <span className="font-display text-stone-700">Pet Health Record</span>
          </span>
          <p className="label-mono">A portfolio project · Not veterinary advice</p>
        </div>
      </footer>
    </div>
  );
}

/** An illustrative open booklet: the data page on the left, stamped vaccinations on the right. */
function OpenPassport() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-xl select-none">
      {/* The cover, peeking out behind the pages */}
      <div className="passport-cover absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-xl" />
      <div className="shadow-lift relative grid rotate-[-1.5deg] overflow-hidden rounded-lg border border-stone-300 sm:grid-cols-2">
        {/* Left page: data page */}
        <div className="guilloche relative p-5 sm:border-r sm:border-stone-300">
          <p className="label-mono text-brand-700 flex items-center gap-1.5">
            <PawIcon className="size-3" />
            Pet health passport
          </p>
          <div className="mt-4 flex gap-3">
            <span className="border-sheet grid h-24 w-20 shrink-0 place-items-center rounded-[3px] border-[3px] bg-[#efdcb8] text-[#8a5a17] ring-1 ring-stone-400/70">
              <PawIcon className="size-9" />
            </span>
            <div className="min-w-0">
              <p className="label-mono text-stone-500">Name</p>
              <p className="font-display text-3xl leading-none font-medium">Biscuit</p>
              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
                <Field label="Species" value="Dog" />
                <Field label="Sex" value="M, neut." />
                <Field label="Born" value="11.10.21" />
                <Field label="Weight" value="31.9 kg" />
              </div>
            </div>
          </div>
          <p className="mt-5 overflow-hidden font-mono text-[10px] tracking-[0.25em] whitespace-nowrap text-stone-400">
            P&lt;PET&lt;BISCUIT&lt;&lt;GOLDEN&lt;RETRIEVER&lt;&lt;&lt;&lt;
          </p>
          <p className="mt-0.5 overflow-hidden font-mono text-[10px] tracking-[0.25em] whitespace-nowrap text-stone-400">
            985112004567321&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
          </p>
          {/* A sheen down the fold */}
          <span className="pointer-events-none absolute inset-y-0 right-0 hidden w-6 bg-gradient-to-l from-stone-900/[0.06] to-transparent sm:block" />
        </div>

        {/* Right page: vaccinations, stamped */}
        <div className="bg-sheet relative p-5">
          <p className="label-mono text-stone-500">Vaccinations · P.04</p>
          <ul className="mt-3 divide-y divide-dashed divide-stone-300 font-mono text-xs">
            <VaccineLine name="Rabies" date="05.01.24" />
            <VaccineLine name="DHPP" date="21.11.24" />
            <VaccineLine name="Bordetella" date="14.06.26" />
            <VaccineLine name="Leptospirosis" date="16.12.25" />
          </ul>
          <Stamp className="top-3 right-3 rotate-[-9deg]" tone="green">
            Up to date
          </Stamp>
          <Stamp className="right-6 bottom-12 rotate-[7deg]" tone="red">
            Due 16 Dec
          </Stamp>
          <Stamp className="bottom-4 left-5 rotate-[-4deg]" tone="amber">
            Reminder sent
          </Stamp>
          <span className="pointer-events-none absolute inset-y-0 left-0 hidden w-6 bg-gradient-to-r from-stone-900/[0.06] to-transparent sm:block" />
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label-mono text-[9px] text-stone-500">{label}</p>
      <p className="font-mono text-xs text-stone-900">{value}</p>
    </div>
  );
}

function VaccineLine({ name, date }: { name: string; date: string }) {
  return (
    <li className="flex justify-between py-2.5">
      <span>{name}</span>
      <span className="text-stone-500">{date}</span>
    </li>
  );
}

function Stamp({
  children,
  className,
  tone,
}: {
  children: ReactNode;
  className: string;
  tone: "green" | "red" | "amber";
}) {
  const tones = {
    green: "border-brand-600 text-brand-600",
    red: "border-red-500 text-red-600",
    amber: "border-amber-500 text-amber-700",
  };
  return (
    <span
      className={cx(
        "label-mono absolute rounded-[4px] border-2 px-2 py-0.5 text-xs font-medium opacity-85 mix-blend-multiply",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
