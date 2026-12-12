import { Logo, PawIcon } from "@/components/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* The passport cover */}
      <aside className="passport-cover relative hidden flex-col items-center justify-center overflow-hidden p-12 text-center shadow-[inset_-12px_0_0_rgb(0_0_0/0.2)] lg:flex">
        <p className="label-mono text-accent-300/80 tracking-[0.3em]">Household of pets</p>
        <span className="border-accent-300/70 text-accent-200 mt-10 grid size-28 place-items-center rounded-full border-4 border-double">
          <PawIcon className="size-14" />
        </span>
        <p className="font-display text-accent-100 mt-10 text-5xl leading-tight font-medium tracking-[0.08em] uppercase">
          Pet health
          <br />
          passport
        </p>
        <p className="label-mono text-accent-300/70 mt-6 tracking-[0.3em]">
          Vaccinations · Medications · Visits
        </p>
        <p className="text-brand-100/60 absolute bottom-8 max-w-xs text-sm">
          A portfolio project. Not a substitute for veterinary advice.
        </p>
      </aside>

      <div className="flex flex-col items-center justify-center px-6 py-12">
        <div className="lg:hidden">
          <Logo />
        </div>
        <main className="bg-sheet mt-8 w-full max-w-md rounded-lg border border-stone-300 p-8 lg:mt-0">
          {children}
        </main>
      </div>
    </div>
  );
}
