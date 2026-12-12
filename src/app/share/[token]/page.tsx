import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { AttachmentList } from "@/components/attachment-list";
import { DateTile } from "@/components/date-tile";
import {
  ClipboardIcon,
  EyeIcon,
  PillIcon,
  ScaleIcon,
  StethoscopeIcon,
  SyringeIcon,
} from "@/components/icons";
import { LogoMark } from "@/components/logo";
import { PassportDataPage } from "@/components/passport-page";
import { WeightChart } from "@/components/weight-chart";
import { Badge, Card, CardHeader, DefinitionList, EmptyState, Skeleton } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate, todayUtc } from "@/lib/dates";
import { FREQUENCY_LABELS, formatWeight } from "@/lib/labels";
import { dueStatus, latestVaccinations } from "@/lib/reminders";
import { getActiveShare } from "@/lib/share-access";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shared pet record",
  robots: { index: false, follow: false },
};

export default function SharedRecordPage({ params }: PageProps<"/share/[token]">) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-500">
        <span className="flex items-center gap-2.5">
          <LogoMark className="size-7" />
          <span>
            Shared from <span className="font-medium text-stone-700">{SITE_NAME}</span>
          </span>
        </span>
        <span className="bg-sheet inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-stone-600 ring-1 ring-stone-200">
          <EyeIcon className="size-3.5" />
          Read-only
        </span>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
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
      <PassportDataPage pet={pet} photoSrc={pet.photoKey ? `/share/${token}/photo` : null} />

      <Card>
        <CardHeader title="At a glance" icon={<ClipboardIcon className="size-[18px]" />} />
        <DefinitionList
          items={[
            ["Latest weight", pet.weights[0] ? formatWeight(pet.weights[0].weightKg) : "—"],
            ["Weighed", pet.weights[0] ? formatDate(pet.weights[0].date) : "—"],
            ["Last vet visit", pet.visits[0] ? formatDate(pet.visits[0].date) : "—"],
            ["Current medications", currentMeds.length ? String(currentMeds.length) : "None"],
          ]}
        />
        {pet.notes ? (
          <p className="border-accent-300 bg-accent-50/60 mt-5 rounded-md border border-dashed p-4 text-sm whitespace-pre-line text-stone-700">
            {pet.notes}
          </p>
        ) : null}
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Vaccinations" icon={<SyringeIcon className="size-[18px]" />} />
          {pet.vaccinations.length ? (
            <ul className="divide-y divide-stone-100 text-sm">
              {pet.vaccinations.map((v) => {
                const status = latestIds.has(v.id) ? dueStatus(v.dueOn, today) : null;
                return (
                  <li key={v.id} className="flex items-start justify-between gap-3 py-2.5">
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
          <CardHeader title="Medications" icon={<PillIcon className="size-[18px]" />} />
          {pet.medications.length ? (
            <ul className="divide-y divide-stone-100 text-sm">
              {[...currentMeds, ...pastMeds].map((m) => (
                <li key={m.id} className="py-2.5">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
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
        <CardHeader title="Weight" icon={<ScaleIcon className="size-[18px]" />} />
        <WeightChart entries={pet.weights} />
      </Card>

      <Card>
        <CardHeader title="Vet visits" icon={<StethoscopeIcon className="size-[18px]" />} />
        {pet.visits.length ? (
          <ol className="space-y-5">
            {pet.visits.map((visit) => (
              <li key={visit.id} className="flex gap-4">
                <DateTile date={visit.date} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-stone-900">{visit.reason}</p>
                  <p className="text-sm text-stone-500">{visit.clinic}</p>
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
                </div>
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
