import type { Metadata } from "next";
import Link from "next/link";
import { CheckIcon, ClockIcon, PlusIcon } from "@/components/icons";
import { PawIcon } from "@/components/logo";
import { petPhotoUrl } from "@/components/pet-avatar";
import { UpcomingList } from "@/components/upcoming-list";
import { ButtonLink, Card, CardHeader, EmptyState, PageHeader, cx } from "@/components/ui";
import { getUpcoming, listPets, type UpcomingItem } from "@/lib/data";
import { daysBetween, formatAge, todayUtc } from "@/lib/dates";
import { SPECIES_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Your pets" };

export default async function PetsPage() {
  const [pets, upcoming] = await Promise.all([listPets(), getUpcoming()]);
  const today = todayUtc();
  const overdue = upcoming.filter((item) => item.status === "overdue").length;
  const thisWeek = upcoming.filter(
    (item) => item.status !== "overdue" && daysBetween(today, item.dueOn) <= 7,
  ).length;
  const attention = overdue + thisWeek;

  return (
    <>
      <PageHeader
        eyebrow="Household register"
        title="Your pets"
        description={
          pets.length === 0
            ? "Add a pet to start their health record."
            : `${pets.length} pet${pets.length === 1 ? "" : "s"} · ${
                attention === 0
                  ? "nothing needs attention this week"
                  : `${attention} thing${attention === 1 ? " needs" : "s need"} attention this week`
              }`
        }
        action={
          <ButtonLink href="/pets/new">
            <PlusIcon className="size-4" />
            Add a pet
          </ButtonLink>
        }
      />

      {pets.length === 0 ? (
        <Card>
          <EmptyState title="No pets yet" icon={<PawIcon className="size-6" />}>
            <Link href="/pets/new" className="text-brand-700 font-medium hover:underline">
              Add your first pet
            </Link>{" "}
            to start their health record.
          </EmptyState>
        </Card>
      ) : (
        <>
          <dl className="bg-sheet mb-10 grid grid-cols-3 divide-x divide-dashed divide-stone-300 rounded-lg border border-stone-300">
            <Tally label="Overdue" value={overdue} tone={overdue ? "red" : "muted"} />
            <Tally label="Due in 7 days" value={thisWeek} tone={thisWeek ? "amber" : "muted"} />
            <Tally label="Next 30 days" value={upcoming.length - overdue} tone="ink" />
          </dl>

          <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
            <ul className="grid content-start gap-5 sm:grid-cols-2">
              {pets.map((pet) => (
                <li key={pet.id}>
                  <PassportCover
                    pet={pet}
                    next={upcoming.find((item) => item.petId === pet.id)}
                    today={today}
                  />
                </li>
              ))}
              <li>
                <Link
                  href="/pets/new"
                  className="hover:border-brand-500 hover:text-brand-700 flex h-full min-h-44 flex-col items-center justify-center gap-3 rounded-l-sm rounded-r-lg border-2 border-dashed border-stone-400/70 text-sm font-medium text-stone-500 transition"
                >
                  <PlusIcon className="size-6" />
                  Issue a new passport
                </Link>
              </li>
            </ul>
            <Card className="self-start lg:sticky lg:top-24">
              <CardHeader title="Coming up" description="Next 30 days and anything overdue" />
              <UpcomingList items={upcoming} />
            </Card>
          </div>
        </>
      )}
    </>
  );
}

type PetSummary = Awaited<ReturnType<typeof listPets>>[number];

/**
 * Each pet on the dashboard is a little passport booklet: the green cover
 * carries the name, and a paper slip tucked into it carries what matters at a
 * glance (what's due next, how urgent it is, and the latest weight).
 */
function PassportCover({
  pet,
  next,
  today,
}: {
  pet: PetSummary;
  next?: UpcomingItem;
  today: Date;
}) {
  const latest = pet.weights[0];
  const photo = petPhotoUrl(pet);
  const subtitle = [
    pet.breed ?? SPECIES_LABELS[pet.species],
    pet.birthDate ? formatAge(pet.birthDate) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const days = next ? daysBetween(today, next.dueOn) : null;
  const urgency = !next
    ? "clear"
    : next.status === "overdue"
      ? "overdue"
      : days !== null && days <= 7
        ? "soon"
        : "later";
  const when =
    days === null
      ? "All up to date"
      : days < 0
        ? `${-days} day${days === -1 ? "" : "s"} overdue`
        : days === 0
          ? "Today"
          : days === 1
            ? "Tomorrow"
            : `In ${days} days`;

  return (
    <Link
      href={`/pets/${pet.id}`}
      className="group passport-cover hover:shadow-lift relative flex h-full flex-col overflow-hidden rounded-l-sm rounded-r-lg shadow-[inset_6px_0_0_rgb(0_0_0/0.25)] transition duration-200 hover:-translate-y-1"
    >
      <span className="flex items-center gap-4 px-6 pt-5 pb-5">
        <span className="border-accent-300/70 grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-double">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="size-full object-cover" />
          ) : (
            <PawIcon className="text-accent-200 size-7" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-display text-accent-100 block truncate text-3xl leading-tight font-medium tracking-tight">
            {pet.name}
          </span>
          <span className="block truncate text-sm text-white/85">{subtitle}</span>
        </span>
      </span>

      {/* The paper slip */}
      <span className="bg-sheet mx-2 mt-auto mb-2 flex items-stretch rounded-md text-stone-900">
        <span className="min-w-0 flex-1 px-4 py-3">
          <span className="label-mono block text-stone-500">Next due</span>
          <span className="mt-0.5 block truncate font-medium">
            {next ? next.name : "Nothing due"}
          </span>
          <span
            className={cx(
              "mt-1.5 inline-flex items-center gap-1 rounded-full py-0.5 pr-2.5 pl-1.5 text-xs font-semibold",
              urgencyPill[urgency],
            )}
          >
            {urgency === "clear" ? (
              <CheckIcon className="size-3.5" />
            ) : (
              <ClockIcon className="size-3.5" />
            )}
            {when}
          </span>
        </span>
        <span className="flex shrink-0 flex-col justify-center border-l border-dashed border-stone-300 px-4 py-3 text-right">
          <span className="label-mono block text-stone-500">Weight</span>
          <span className="mt-0.5 block font-mono text-sm font-medium">
            {latest ? `${formatKg(latest.weightKg)} kg` : "—"}
          </span>
        </span>
      </span>
    </Link>
  );
}

const urgencyPill = {
  overdue: "bg-red-600 text-white",
  soon: "bg-amber-100 text-amber-800",
  later: "bg-stone-200/70 text-stone-700",
  clear: "bg-brand-100 text-brand-800",
} as const;

/** Card weights in kg only; the full kg/lb reading is on the pet's page. */
function formatKg(kg: number) {
  return kg < 10 ? kg.toFixed(2) : kg.toFixed(1);
}

const tallyTones = {
  red: "text-red-600",
  amber: "text-amber-700",
  ink: "text-stone-900",
  muted: "text-stone-400",
} as const;

function Tally({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: keyof typeof tallyTones;
}) {
  return (
    <div className="flex flex-col-reverse px-4 py-4 sm:px-6">
      <dt className="label-mono mt-1 text-stone-500">{label}</dt>
      <dd className={cx("font-display text-4xl leading-none font-medium", tallyTones[tone])}>
        {value}
      </dd>
    </div>
  );
}
