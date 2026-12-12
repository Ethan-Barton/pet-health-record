import type { Pet } from "@/generated/prisma/client";
import { ActionForm, CheckboxField, SelectField, TextAreaField, TextField } from "./form";
import { SEX_LABELS, SPECIES_LABELS } from "@/lib/labels";
import { toDateInput } from "@/lib/dates";
import type { FormState } from "@/lib/validation";

const speciesOptions = Object.entries(SPECIES_LABELS).map(([value, label]) => ({ value, label }));
const sexOptions = Object.entries(SEX_LABELS).map(([value, label]) => ({ value, label }));

export function PetForm({
  action,
  pet,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  pet?: Pet;
  submitLabel: string;
}) {
  return (
    <ActionForm action={action} submitLabel={submitLabel}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label="Name" defaultValue={pet?.name} required />
        <SelectField
          name="species"
          label="Species"
          options={speciesOptions}
          placeholder="Choose…"
          defaultValue={pet?.species}
        />
        <TextField
          name="breed"
          label="Breed"
          defaultValue={pet?.breed ?? undefined}
          placeholder="e.g. Labrador Retriever"
        />
        <TextField
          name="birthDate"
          label="Birth date"
          type="date"
          defaultValue={pet?.birthDate ? toDateInput(pet.birthDate) : undefined}
          hint="An estimate is fine for rescues."
        />
        <SelectField
          name="sex"
          label="Sex"
          options={sexOptions}
          defaultValue={pet?.sex ?? "UNKNOWN"}
        />
        <TextField
          name="microchip"
          label="Microchip number"
          defaultValue={pet?.microchip ?? undefined}
          hint="Usually 15 digits, on the adoption or vet paperwork."
        />
      </div>
      <CheckboxField name="neutered" label="Spayed or neutered" defaultChecked={pet?.neutered} />
      <TextAreaField
        name="notes"
        label="Notes"
        defaultValue={pet?.notes ?? undefined}
        hint="Allergies, temperament, diet: anything a vet or sitter should know."
      />
    </ActionForm>
  );
}
