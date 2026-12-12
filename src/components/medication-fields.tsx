import { SelectField, TextAreaField, TextField } from "./form";
import { toDateInput } from "@/lib/dates";
import { FREQUENCY_LABELS } from "@/lib/labels";
import type { DoseFrequency } from "@/generated/prisma/enums";

const frequencyOptions = Object.entries(FREQUENCY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

type Medication = {
  name: string;
  dose: string;
  frequency: DoseFrequency;
  startOn: Date;
  endOn: Date | null;
  notes: string | null;
};

export function MedicationFields({ medication }: { medication?: Medication }) {
  return (
    <>
      <TextField
        name="name"
        label="Medication"
        defaultValue={medication?.name}
        placeholder="e.g. Heartworm preventative"
      />
      <TextField
        name="dose"
        label="Dose"
        defaultValue={medication?.dose}
        placeholder="e.g. 1 chewable, 25 mg"
      />
      <SelectField
        name="frequency"
        label="How often"
        options={frequencyOptions}
        placeholder="Choose…"
        defaultValue={medication?.frequency}
        hint="Reminders are emailed for doses every 2 weeks or less often."
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          name="startOn"
          label="Start date"
          type="date"
          defaultValue={medication ? toDateInput(medication.startOn) : undefined}
        />
        <TextField
          name="endOn"
          label="End date"
          type="date"
          defaultValue={medication?.endOn ? toDateInput(medication.endOn) : undefined}
          hint="Leave empty if ongoing."
        />
      </div>
      <TextAreaField
        name="notes"
        label="Notes"
        rows={2}
        defaultValue={medication?.notes ?? undefined}
      />
    </>
  );
}
