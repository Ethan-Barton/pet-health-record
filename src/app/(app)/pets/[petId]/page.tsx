import Link from "next/link";
import { UpcomingList } from "@/components/upcoming-list";
import { WeightChart } from "@/components/weight-chart";
import { Card, CardHeader, DefinitionList, EmptyState } from "@/components/ui";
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
        <CardHeader title="Coming up" description="Next 30 days and anything overdue" />
        <UpcomingList items={upcoming} showPet={false} />
      </Card>

      <Card>
        <CardHeader title="Details" />
        <DefinitionList
          items={[
            ["Birth date", formatDate(pet.birthDate)],
            ["Microchip", pet.microchip ?? "—"],
            [
              "Latest weight",
              weights[0]
                ? `${formatWeight(weights[0].weightKg)}, ${formatDate(weights[0].date)}`
                : "—",
            ],
          ]}
        />
        {pet.notes ? (
          <div className="mt-4 rounded-lg bg-stone-50 p-3 text-sm whitespace-pre-line text-stone-700">
            {pet.notes}
          </div>
        ) : null}
      </Card>

      <Card>
        <CardHeader
          title="Weight"
          action={
            <Link
              href={`/pets/${petId}/weight`}
              className="text-brand-700 text-sm font-medium hover:underline"
            >
              Log weight
            </Link>
          }
        />
        <WeightChart entries={weights} height={180} />
      </Card>

      <Card>
        <CardHeader
          title="Current medications"
          action={
            <Link
              href={`/pets/${petId}/medications`}
              className="text-brand-700 text-sm font-medium hover:underline"
            >
              Manage
            </Link>
          }
        />
        {medications.length ? (
          <ul className="divide-y divide-stone-100 text-sm">
            {medications.map((m) => (
              <li key={m.id} className="py-2">
                <p className="font-medium text-stone-900">{m.name}</p>
                <p className="text-stone-500">
                  {m.dose} · {FREQUENCY_LABELS[m.frequency]}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No current medications" />
        )}
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader
          title="Recent vet visits"
          action={
            <Link
              href={`/pets/${petId}/visits`}
              className="text-brand-700 text-sm font-medium hover:underline"
            >
              All visits
            </Link>
          }
        />
        {visits.length ? (
          <ul className="divide-y divide-stone-100 text-sm">
            {visits.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-4 py-2">
                <Link
                  href={`/pets/${petId}/visits/${v.id}`}
                  className="hover:text-brand-700 font-medium text-stone-900"
                >
                  {v.reason}
                </Link>
                <span className="text-stone-500">
                  {v.clinic} · {formatDate(v.date)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No visits yet" />
        )}
      </Card>
    </div>
  );
}
