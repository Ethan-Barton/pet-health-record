import type { Metadata } from "next";
import Link from "next/link";
import { createVisit } from "@/app/actions/visits";
import { ActionForm } from "@/components/form";
import { VisitFields } from "@/components/visit-fields";
import { DateTile } from "@/components/date-tile";
import { ChevronRightIcon, PaperclipIcon, StethoscopeIcon } from "@/components/icons";
import { Card, CardHeader, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";

export const metadata: Metadata = { title: "Vet visits" };

export default async function VisitsPage({ params }: PageProps<"/pets/[petId]/visits">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const visits = await db.vetVisit.findMany({
    where: { petId },
    orderBy: { date: "desc" },
    select: {
      id: true,
      date: true,
      clinic: true,
      reason: true,
      notes: true,
      _count: { select: { attachments: true } },
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <Card>
        <CardHeader title="Visit history" icon={<StethoscopeIcon className="size-[18px]" />} />
        {visits.length ? (
          <ul className="-mx-2 space-y-1">
            {visits.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/pets/${pet.id}/visits/${v.id}`}
                  className="group flex gap-4 rounded-xl px-2 py-3 transition hover:bg-stone-50"
                >
                  <DateTile date={v.date} />
                  <div className="min-w-0 flex-1">
                    <p className="group-hover:text-brand-700 font-medium text-stone-900">
                      {v.reason}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-2 text-sm text-stone-500">
                      {v.clinic}
                      {v._count.attachments ? (
                        <span className="inline-flex items-center gap-1 text-stone-500">
                          <PaperclipIcon className="size-3.5" />
                          {v._count.attachments} file{v._count.attachments === 1 ? "" : "s"}
                        </span>
                      ) : null}
                    </p>
                    {v.notes ? (
                      <p className="mt-1 line-clamp-2 text-sm text-stone-600">{v.notes}</p>
                    ) : null}
                  </div>
                  <ChevronRightIcon className="mt-1 size-4 shrink-0 text-stone-300 group-hover:text-stone-500" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No visits recorded" icon={<StethoscopeIcon className="size-5" />} />
        )}
      </Card>
      <Card className="self-start">
        <CardHeader title="Add a visit" description="You can attach files on the next screen." />
        <ActionForm action={createVisit.bind(null, pet.id)} submitLabel="Save visit">
          <VisitFields />
        </ActionForm>
      </Card>
    </div>
  );
}
