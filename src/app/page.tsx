import { Logo } from "@/components/logo";
import { DemoButton } from "@/components/demo-button";
import { ButtonLink } from "@/components/ui";
import { SITE_DESCRIPTION } from "@/lib/site";

const features = [
  {
    title: "One record per pet",
    body: "Vaccines, medications, weight, vet visits and their paperwork, instead of a drawer of discharge sheets.",
  },
  {
    title: "Reminders before things are due",
    body: "An email a week before a booster or a monthly preventative, so nothing lapses quietly.",
  },
  {
    title: "Share with your vet or sitter",
    body: "A read-only link to one pet's record that expires on its own, and that you can revoke at any time.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <ButtonLink href="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink href="/signup">Sign up</ButtonLink>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pt-16 pb-24">
        <p className="text-brand-700 text-sm font-medium tracking-wide uppercase">For pet owners</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-balance text-stone-900 sm:text-5xl">
          Your pet&apos;s health history, ready when the vet asks.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-pretty text-stone-600">{SITE_DESCRIPTION}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/signup" className="px-5 py-2.5">
            Create a free account
          </ButtonLink>
          <DemoButton />
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <h2 className="font-semibold text-stone-900">{feature.title}</h2>
              <p className="mt-2 text-sm text-stone-600">{feature.body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-stone-200 py-6 text-center text-sm text-stone-500">
        A portfolio project. Not a substitute for veterinary advice.
      </footer>
    </div>
  );
}
