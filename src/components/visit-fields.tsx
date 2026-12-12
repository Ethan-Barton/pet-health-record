import { TextAreaField, TextField } from "./form";
import { toDateInput, todayUtc } from "@/lib/dates";

type Visit = { date: Date; clinic: string; reason: string; notes: string | null };

export function VisitFields({ visit }: { visit?: Visit }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          name="date"
          label="Date"
          type="date"
          defaultValue={toDateInput(visit?.date ?? todayUtc())}
        />
        <TextField name="clinic" label="Clinic" defaultValue={visit?.clinic} />
      </div>
      <TextField
        name="reason"
        label="Reason for visit"
        defaultValue={visit?.reason}
        placeholder="e.g. Annual exam, limping"
      />
      <TextAreaField
        name="notes"
        label="Notes"
        rows={5}
        defaultValue={visit?.notes ?? undefined}
        hint="Diagnosis, treatment, instructions, follow-ups."
      />
    </>
  );
}
