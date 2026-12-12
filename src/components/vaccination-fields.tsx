import { TextAreaField, TextField } from "./form";
import { toDateInput } from "@/lib/dates";

type Vaccination = {
  name: string;
  givenOn: Date;
  dueOn: Date | null;
  clinic: string | null;
  notes: string | null;
};

export function VaccinationFields({ vaccination }: { vaccination?: Vaccination }) {
  return (
    <>
      <TextField
        name="name"
        label="Vaccine"
        defaultValue={vaccination?.name}
        placeholder="e.g. Rabies, DHPP, FVRCP"
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          name="givenOn"
          label="Date given"
          type="date"
          defaultValue={vaccination ? toDateInput(vaccination.givenOn) : undefined}
        />
        <TextField
          name="dueOn"
          label="Next due"
          type="date"
          defaultValue={vaccination?.dueOn ? toDateInput(vaccination.dueOn) : undefined}
          hint="From the certificate."
        />
      </div>
      <TextField name="clinic" label="Clinic" defaultValue={vaccination?.clinic ?? undefined} />
      <TextAreaField
        name="notes"
        label="Notes"
        rows={2}
        defaultValue={vaccination?.notes ?? undefined}
      />
    </>
  );
}
