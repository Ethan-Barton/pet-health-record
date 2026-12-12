import type { ReactNode } from "react";
import type { Sex, Species } from "@/generated/prisma/enums";
import { formatAge, formatDate } from "@/lib/dates";
import { SEX_LABELS, SPECIES_LABELS } from "@/lib/labels";
import { PawIcon } from "./logo";
import { PetAvatar, machineReadableLine, passportNumber } from "./pet-avatar";

type PassportPet = {
  id: string;
  name: string;
  species: Species;
  breed: string | null;
  sex: Sex;
  neutered: boolean;
  birthDate: Date | null;
  microchip: string | null;
};

/**
 * A pet's "data page", laid out like a passport: photo, typed fields,
 * document number and the machine-readable line. Used by the owner's pet
 * pages and by the read-only share page.
 */
export function PassportDataPage({
  pet,
  photoSrc,
  action,
  footer,
}: {
  pet: PassportPet;
  photoSrc: string | null;
  action?: ReactNode;
  footer?: ReactNode;
}) {
  const fields: [string, string][] = [
    ["Species", SPECIES_LABELS[pet.species]],
    ["Breed", pet.breed ?? "—"],
    [
      "Sex",
      pet.sex === "UNKNOWN"
        ? "Unknown"
        : `${SEX_LABELS[pet.sex]}${pet.neutered ? (pet.sex === "MALE" ? ", neutered" : ", spayed") : ""}`,
    ],
    ["Born", pet.birthDate ? formatDate(pet.birthDate) : "—"],
    ["Age", pet.birthDate ? formatAge(pet.birthDate) : "—"],
    ["Microchip", pet.microchip ?? "—"],
  ];

  return (
    <div
      className={
        footer
          ? "guilloche overflow-hidden rounded-t-lg border-x border-t border-stone-300"
          : "guilloche overflow-hidden rounded-lg border border-stone-300"
      }
    >
      <div className="flex items-center justify-between gap-4 border-b border-dashed border-stone-300 px-5 py-2.5 sm:px-7">
        <p className="label-mono text-brand-700 flex items-center gap-2">
          <PawIcon className="size-3.5" />
          Pet health passport
        </p>
        <p className="label-mono text-stone-500">No. {passportNumber(pet.id)}</p>
      </div>

      <div className="flex flex-col gap-5 px-5 pt-5 pb-4 sm:flex-row sm:px-7">
        <PetAvatar name={pet.name} species={pet.species} src={photoSrc} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="label-mono text-stone-500">Name</p>
              <h1 className="font-display truncate text-4xl font-medium tracking-tight text-stone-900 sm:text-5xl">
                {pet.name}
              </h1>
            </div>
            {action}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3">
            {fields.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="label-mono text-stone-500">{label}</dt>
                <dd className="mt-0.5 truncate font-mono text-sm text-stone-900" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="overflow-hidden px-5 pb-4 font-mono text-[11px] tracking-[0.32em] whitespace-nowrap text-stone-400 sm:px-7"
      >
        {machineReadableLine(pet)}
      </p>

      {footer}
    </div>
  );
}
