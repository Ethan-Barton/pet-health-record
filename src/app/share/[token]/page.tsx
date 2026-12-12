import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { AttachmentList } from "@/components/attachment-list";
import { PawIcon } from "@/components/logo";
import { PetAvatar } from "@/components/pet-avatar";
import { WeightChart } from "@/components/weight-chart";
import { Badge, Card, CardHeader, DefinitionList, EmptyState, Skeleton } from "@/components/ui";
import { db } from "@/lib/db";
import { formatAge, formatDate, todayUtc } from "@/lib/dates";
import { FREQUENCY_LABELS, SEX_LABELS, SPECIES_LABELS, formatWeight } from "@/lib/labels";
import { dueStatus, latestVaccinations } from "@/lib/reminders";
import { getActiveShare } from "@/lib/share-access";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shared pet record",
  robots: { index: false, follow: false },
};

export default function SharedRecordPage({ params }: PageProps<"/share/[token]">) {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between gap-4 text-sm text-stone-500">
        <span className="flex items-center gap-2">
          <PawIcon className="text-brand-600 size-4" /> Read-only record shared from {SITE_NAME}
        </span>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <SharedRecord params={params} />
      </Suspense>
    </div>
  );
}

async function SharedRecord({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const share = await getActiveShare(token);
  if (!share) notFound();

  const pet = await db.pet.findUniqueOrThrow({
    where: { id: share.petId },
    include: {
      weights: { orderBy: { date: "desc" }, take: 24 },
      vaccinations: { orderBy: { givenOn: "desc" } },
      medications: { orderBy: { startOn: "desc" } },
      visits: {
        orderBy: { date: "desc" },
        include: { attachments: { orderBy: { createdAt: "asc" } } },
      },
    },
  });

  after(() =>
    db.shareLink.update({
      where: { id: share.id },
      data: { viewCount: { increment: 1 }, lastViewedAt: new Date() },
    }),
  );

  const today = todayUtc();
  const latestIds = new Set(latestVaccinations(pet.vaccinations).map((v) => v.id));
  const currentMeds = pet.medications.filter(
    (m) => m.startOn <= today && (!m.endOn || m.endOn >= today),
  );
  const pastMeds = pet.medications.filter((m) => !currentMeds.includes(m));

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
        <PetAvatar
          name={pet.name}
          species={pet.species}
          src={pet.photoKey ? `/share/${token}/photo` : null}
          size="lg"
        />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{pet.name}</h1>
          <p className="text-sm text-stone-500">
            {[
              pet.breed,
              SPECIES_LABELS[pet.species],
              pet.birthDate ? formatAge(pet.birthDate) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </header>

      <Card>
        <CardHeader title="Details" />
        <DefinitionList
          items={[
            ["Species", SPECIES_LABELS[pet.species]],
            ["Breed", pet.breed ?? "—"],
            ["Sex", `${SEX_LABELS[pet.sex]}${pet.neutered ? " (spayed/neutered)" : ""}`],
            ["Birth date", formatDate(pet.birthDate)],
            ["Microchip", pet.microchip ?? "—"],
            [
              "Latest weight",
              pet.weights[0]
                ? `${formatWeight(pet.weights[0].weightKg)}, ${formatDate(pet.weights[0].date)}`
                : "—",
            ],
          ]}
        />
        {pet.notes ? (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm whitespace-pre-line text-amber-900">
            {pet.notes}
          </p>
        ) : null}
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Vaccinations" />
          {pet.vaccinations.length ? (
            <ul className="divide-y divide-stone-100 text-sm">
              {pet.vaccinations.map((v) => {
                const status = latestIds.has(v.id) ? dueStatus(v.dueOn, today) : null;
                return (
                  <li key={v.id} className="flex items-start justify-between gap-3 py-2">
                    <div>
                      <p className="font-medium">{v.name}</p>
                      <p className="text-stone-500">
                        Given {formatDate(v.givenOn)}
                        {v.dueOn ? ` · due ${formatDate(v.dueOn)}` : ""}
                      </p>
                    </div>
                    {status === "overdue" ? <Badge tone="red">Overdue</Badge> : null}
                    {status === "due-soon" ? <Badge tone="amber">Due soon</Badge> : null}
                    {status === "current" ? <Badge tone="green">Current</Badge> : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="None recorded" />
          )}
        </Card>

        <Card>
          <CardHeader title="Medications" />
          {pet.medications.length ? (
            <ul className="divide-y divide-stone-100 text-sm">
              {[...currentMeds, ...pastMeds].map((m) => (
                <li key={m.id} className="py-2">
                  <p className="font-medium">
                    {m.name} {currentMeds.includes(m) ? <Badge tone="green">Current</Badge> : null}
                  </p>
                  <p className="text-stone-500">
                    {m.dose} · {FREQUENCY_LABELS[m.frequency]} · {formatDate(m.startOn)}
                    {m.endOn ? ` to ${formatDate(m.endOn)}` : " onward"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="None recorded" />
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="Weight" />
        <WeightChart entries={pet.weights} />
      </Card>

      <Card>
        <CardHeader title="Vet visits" />
        {pet.visits.length ? (
          <ol className="space-y-5">
            {pet.visits.map((visit) => (
              <li key={visit.id} className="border-brand-200 border-l-2 pl-4">
                <p className="font-medium">{visit.reason}</p>
                <p className="text-sm text-stone-500">
                  {visit.clinic} · {formatDate(visit.date)}
                </p>
                {visit.notes ? (
                  <p className="mt-1 text-sm whitespace-pre-line text-stone-700">{visit.notes}</p>
                ) : null}
                {visit.attachments.length ? (
                  <div className="mt-2">
                    <AttachmentList
                      attachments={visit.attachments}
                      hrefFor={(id) => `/share/${token}/files/${id}`}
                    />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState title="No visits recorded" />
        )}
      </Card>
    </div>
  );
}
