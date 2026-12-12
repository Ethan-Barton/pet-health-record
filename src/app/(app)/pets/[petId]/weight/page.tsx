import type { Metadata } from "next";
import { addWeight, deleteWeight } from "@/app/actions/records";
import { ActionButton, ActionForm, SelectField, TextField } from "@/components/form";
import { WeightChart } from "@/components/weight-chart";
import { Card, CardHeader, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";
import { formatDate, toDateInput, todayUtc } from "@/lib/dates";
import { formatWeight } from "@/lib/labels";

export const metadata: Metadata = { title: "Weight" };

export default async function WeightPage({ params }: PageProps<"/pets/[petId]/weight">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const entries = await db.weightEntry.findMany({
    where: { petId },
    orderBy: { date: "desc" },
    select: { id: true, date: true, weightKg: true },
  });
  const today = toDateInput(todayUtc());

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <Card>
          <CardHeader title="Trend" />
          <WeightChart entries={entries} />
        </Card>
        <Card>
          <CardHeader title="History" />
          {entries.length ? (
            <table className="w-full text-sm">
              <thead className="text-left text-stone-500">
                <tr>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Weight</th>
                  <th className="pb-2 font-medium">Change</th>
                  <th className="sr-only">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {entries.map((entry, i) => {
                  const previous = entries[i + 1];
                  const change = previous ? entry.weightKg - previous.weightKg : null;
                  return (
                    <tr key={entry.id}>
                      <td className="py-2">{formatDate(entry.date)}</td>
                      <td className="py-2 font-medium">{formatWeight(entry.weightKg)}</td>
                      <td className="py-2 text-stone-500">
                        {change === null ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(2)} kg`}
                      </td>
                      <td className="py-2 text-right">
                        <ActionButton
                          action={deleteWeight.bind(null, pet.id, entry.id)}
                          confirm="Delete this weight?"
                        >
                          Delete
                        </ActionButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No weights logged yet" />
          )}
        </Card>
      </div>
      <Card className="self-start">
        <CardHeader title="Log a weight" />
        <ActionForm action={addWeight.bind(null, pet.id)} submitLabel="Save weight" resetOnSuccess>
          <TextField name="date" label="Date" type="date" defaultValue={today} max={today} />
          <div className="grid grid-cols-[1fr_6rem] gap-3">
            <TextField name="weight" label="Weight" type="number" step="0.01" min="0" />
            <SelectField
              name="unit"
              label="Unit"
              defaultValue="kg"
              options={[
                { value: "kg", label: "kg" },
                { value: "lb", label: "lb" },
              ]}
            />
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
