import type { Metadata } from "next";
import Link from "next/link";
import { createVisit } from "@/app/actions/visits";
import { ActionForm } from "@/components/form";
import { VisitFields } from "@/components/visit-fields";
import { Card, CardHeader, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";
import { formatDate } from "@/lib/dates";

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
        <CardHeader title="Visit history" />
        {visits.length ? (
          <ul className="divide-y divide-stone-100">
            {visits.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/pets/${pet.id}/visits/${v.id}`}
                  className="-mx-2 block rounded-lg px-2 py-3 hover:bg-stone-50"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium text-stone-900">{v.reason}</p>
                    <p className="text-sm text-stone-500">{formatDate(v.date)}</p>
                  </div>
                  <p className="text-sm text-stone-500">
                    {v.clinic}
                    {v._count.attachments
                      ? ` · ${v._count.attachments} file${v._count.attachments === 1 ? "" : "s"}`
                      : ""}
                  </p>
                  {v.notes ? (
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">{v.notes}</p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No visits recorded" />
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
