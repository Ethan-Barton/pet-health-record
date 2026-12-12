import type { Metadata } from "next";
import { addMedication, deleteMedication, updateMedication } from "@/app/actions/records";
import { ActionButton, ActionForm } from "@/components/form";
import { MedicationFields } from "@/components/medication-fields";
import { PillIcon } from "@/components/icons";
import { Badge, Card, CardHeader, EmptyState, EditDisclosure, RowIcon } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";
import { formatDate, formatRelativeDays, todayUtc } from "@/lib/dates";
import { FREQUENCY_LABELS } from "@/lib/labels";
import { nextDoseOnOrAfter } from "@/lib/reminders";

export const metadata: Metadata = { title: "Medications" };

export default async function MedicationsPage({ params }: PageProps<"/pets/[petId]/medications">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const medications = await db.medication.findMany({
    where: { petId },
    orderBy: { startOn: "desc" },
  });
  const today = todayUtc();
  const isActive = (m: (typeof medications)[number]) =>
    m.startOn <= today && (!m.endOn || m.endOn >= today);
  const active = medications.filter(isActive);
  const past = medications.filter((m) => !isActive(m));

  const renderList = (list: typeof medications) => (
    <ul className="divide-y divide-stone-100">
      {list.map((m) => {
        const next = isActive(m) ? nextDoseOnOrAfter(m, today) : null;
        return (
          <li key={m.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
            <RowIcon tone={next ? "brand" : "muted"}>
              <PillIcon className="size-[18px]" />
            </RowIcon>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-stone-900">{m.name}</p>
                  <p className="text-sm text-stone-500">
                    {m.dose} · {FREQUENCY_LABELS[m.frequency]} · {formatDate(m.startOn)}
                    {m.endOn ? ` to ${formatDate(m.endOn)}` : " onward"}
                  </p>
                  {m.notes ? <p className="mt-1 text-sm text-stone-600">{m.notes}</p> : null}
                </div>
                {next ? <Badge tone="amber">Next dose {formatRelativeDays(next)}</Badge> : null}
              </div>
              <EditDisclosure>
                <ActionForm
                  action={updateMedication.bind(null, pet.id, m.id)}
                  submitLabel="Save changes"
                >
                  <MedicationFields medication={m} />
                </ActionForm>
                <div className="mt-3 border-t border-stone-200 pt-3">
                  <ActionButton
                    action={deleteMedication.bind(null, pet.id, m.id)}
                    confirm={`Delete ${m.name}?`}
                  >
                    Delete record
                  </ActionButton>
                </div>
              </EditDisclosure>
            </div>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <Card>
          <CardHeader title="Current" icon={<PillIcon className="size-[18px]" />} />
          {active.length ? (
            renderList(active)
          ) : (
            <EmptyState title="No current medications" icon={<PillIcon className="size-5" />} />
          )}
        </Card>
        {past.length ? (
          <Card>
            <CardHeader title="Past and scheduled" />
            {renderList(past)}
          </Card>
        ) : null}
      </div>
      <Card className="self-start">
        <CardHeader title="Add a medication" />
        <ActionForm
          action={addMedication.bind(null, pet.id)}
          submitLabel="Save medication"
          resetOnSuccess
        >
          <MedicationFields />
        </ActionForm>
      </Card>
    </div>
  );
}
