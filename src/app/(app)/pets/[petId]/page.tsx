import Link from "next/link";
import { UpcomingList } from "@/components/upcoming-list";
import { WeightChart } from "@/components/weight-chart";
import { DateTile } from "@/components/date-tile";
import {
  ChevronRightIcon,
  ClipboardIcon,
  ClockIcon,
  PillIcon,
  ScaleIcon,
  StethoscopeIcon,
} from "@/components/icons";
import { Card, CardHeader, CardLink, DefinitionList, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet, getUpcoming } from "@/lib/data";
import { formatDate, todayUtc } from "@/lib/dates";
import { FREQUENCY_LABELS, formatWeight } from "@/lib/labels";

export default async function PetOverviewPage({ params }: PageProps<"/pets/[petId]">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const today = todayUtc();

  const [upcoming, weights, medications, visits] = await Promise.all([
    getUpcoming({ petId }),
    db.weightEntry.findMany({
      where: { petId },
      orderBy: { date: "desc" },
      take: 12,
      select: { date: true, weightKg: true },
    }),
    db.medication.findMany({
      where: { petId, startOn: { lte: today }, OR: [{ endOn: null }, { endOn: { gte: today } }] },
      orderBy: { startOn: "desc" },
      select: { id: true, name: true, dose: true, frequency: true },
    }),
    db.vetVisit.findMany({
      where: { petId },
      orderBy: { date: "desc" },
      take: 3,
      select: { id: true, date: true, clinic: true, reason: true },
    }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader
          title="Coming up"
          description="Next 30 days and anything overdue"
          icon={<ClockIcon className="size-[18px]" />}
        />
        <UpcomingList items={upcoming} showPet={false} />
      </Card>

      <Card>
        <CardHeader title="At a glance" icon={<ClipboardIcon className="size-[18px]" />} />
        <DefinitionList
          items={[
            ["Latest weight", weights[0] ? formatWeight(weights[0].weightKg) : "—"],
            ["Weighed", weights[0] ? formatDate(weights[0].date) : "—"],
            ["Last vet visit", visits[0] ? formatDate(visits[0].date) : "—"],
            ["Current medications", medications.length ? String(medications.length) : "None"],
          ]}
        />
        {pet.notes ? (
          <div className="border-accent-300 bg-accent-50/60 mt-5 rounded-md border border-dashed p-4 text-sm whitespace-pre-line text-stone-700">
            <p className="label-mono text-accent-500 mb-1">Notes</p>
            {pet.notes}
          </div>
        ) : null}
      </Card>

      <Card>
        <CardHeader
          title="Weight"
          icon={<ScaleIcon className="size-[18px]" />}
          action={<CardLink href={`/pets/${petId}/weight`}>Log weight</CardLink>}
        />
        <WeightChart entries={weights} height={180} />
      </Card>

      <Card>
        <CardHeader
          title="Current medications"
          icon={<PillIcon className="size-[18px]" />}
          action={<CardLink href={`/pets/${petId}/medications`}>Manage</CardLink>}
        />
        {medications.length ? (
          <ul className="space-y-2 text-sm">
            {medications.map((m) => (
              <li key={m.id} className="rounded-xl bg-stone-50 px-4 py-3 ring-1 ring-stone-100">
                <p className="font-medium text-stone-900">{m.name}</p>
                <p className="mt-0.5 text-stone-500">
                  {m.dose} · {FREQUENCY_LABELS[m.frequency]}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No current medications" icon={<PillIcon className="size-5" />} />
        )}
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader
          title="Recent vet visits"
          icon={<StethoscopeIcon className="size-[18px]" />}
          action={<CardLink href={`/pets/${petId}/visits`}>All visits</CardLink>}
        />
        {visits.length ? (
          <ul className="-mx-2">
            {visits.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/pets/${petId}/visits/${v.id}`}
                  className="group flex items-center gap-4 rounded-xl px-2 py-3 text-sm transition hover:bg-stone-50"
                >
                  <DateTile date={v.date} />
                  <div className="min-w-0 flex-1">
                    <p className="group-hover:text-brand-700 truncate font-medium text-stone-900">
                      {v.reason}
                    </p>
                    <p className="truncate text-stone-500">{v.clinic}</p>
                  </div>
                  <ChevronRightIcon className="size-4 text-stone-300 group-hover:text-stone-500" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No visits yet" icon={<StethoscopeIcon className="size-5" />} />
        )}
      </Card>
    </div>
  );
}
