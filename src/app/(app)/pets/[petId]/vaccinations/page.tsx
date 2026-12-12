import type { Metadata } from "next";
import { addVaccination, deleteVaccination, updateVaccination } from "@/app/actions/records";
import { ActionButton, ActionForm } from "@/components/form";
import { VaccinationFields } from "@/components/vaccination-fields";
import { SyringeIcon } from "@/components/icons";
import { Badge, Card, CardHeader, EditDisclosure, EmptyState, RowIcon } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";
import { formatDate, formatRelativeDays, todayUtc } from "@/lib/dates";
import { dueStatus, latestVaccinations } from "@/lib/reminders";

export const metadata: Metadata = { title: "Vaccinations" };

export default async function VaccinationsPage({
  params,
}: PageProps<"/pets/[petId]/vaccinations">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const vaccinations = await db.vaccination.findMany({
    where: { petId },
    orderBy: { givenOn: "desc" },
  });
  const today = todayUtc();
  const latestIds = new Set(latestVaccinations(vaccinations).map((v) => v.id));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <Card>
        <CardHeader
          title="Vaccination history"
          description="Status is based on the most recent dose of each vaccine."
          icon={<SyringeIcon className="size-[18px]" />}
        />
        {vaccinations.length ? (
          <ul className="divide-y divide-stone-100">
            {vaccinations.map((v) => {
              const current = latestIds.has(v.id);
              const status = current ? dueStatus(v.dueOn, today) : null;
              return (
                <li key={v.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                  <RowIcon
                    tone={
                      status === "overdue"
                        ? "red"
                        : status === "due-soon"
                          ? "amber"
                          : current
                            ? "brand"
                            : "muted"
                    }
                  >
                    <SyringeIcon className="size-[18px]" />
                  </RowIcon>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-stone-900">{v.name}</p>
                        <p className="text-sm text-stone-500">
                          Given {formatDate(v.givenOn)}
                          {v.clinic ? ` at ${v.clinic}` : ""}
                          {v.dueOn ? ` · next due ${formatDate(v.dueOn)}` : ""}
                        </p>
                        {v.notes ? <p className="mt-1 text-sm text-stone-600">{v.notes}</p> : null}
                      </div>
                      <div className="flex items-center gap-1">
                        {status === "overdue" && v.dueOn ? <Badge tone="red">Overdue</Badge> : null}
                        {status === "due-soon" && v.dueOn ? (
                          <Badge tone="amber">Due {formatRelativeDays(v.dueOn)}</Badge>
                        ) : null}
                        {status === "current" ? <Badge tone="green">Up to date</Badge> : null}
                        {!current ? <Badge>Superseded</Badge> : null}
                      </div>
                    </div>
                    <EditDisclosure>
                      <ActionForm
                        action={updateVaccination.bind(null, pet.id, v.id)}
                        submitLabel="Save changes"
                      >
                        <VaccinationFields vaccination={v} />
                      </ActionForm>
                      <div className="mt-3 border-t border-stone-200 pt-3">
                        <ActionButton
                          action={deleteVaccination.bind(null, pet.id, v.id)}
                          confirm={`Delete this ${v.name} record?`}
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
        ) : (
          <EmptyState title="No vaccinations recorded" icon={<SyringeIcon className="size-5" />}>
            Add them from the vaccine certificate.
          </EmptyState>
        )}
      </Card>
      <Card className="self-start">
        <CardHeader
          title="Add a vaccination"
          description="You'll get an email a week before the next due date."
        />
        <ActionForm
          action={addVaccination.bind(null, pet.id)}
          submitLabel="Save vaccination"
          resetOnSuccess
        >
          <VaccinationFields />
        </ActionForm>
      </Card>
    </div>
  );
}
