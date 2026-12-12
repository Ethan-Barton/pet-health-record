import type { Species } from "@/generated/prisma/enums";
import { cx } from "./ui";
import { PawIcon } from "./logo";

/** Muted, paper-friendly inks per species, for the paw shown when there's no photo. */
const tones: Record<Species, string> = {
  DOG: "bg-[#efdcb8] text-[#8a5a17]",
  CAT: "bg-[#d9e0df] text-[#3d5a5c]",
  RABBIT: "bg-[#ecd5cc] text-[#8c4a3a]",
  BIRD: "bg-[#dfe3c4] text-[#5b6620]",
  REPTILE: "bg-[#d3e0cc] text-[#3f6337]",
  SMALL_MAMMAL: "bg-[#ecd9c0] text-[#87582a]",
  OTHER: "bg-stone-200 text-stone-600",
};

const sizes = {
  sm: { box: "size-10", paw: "size-5" },
  md: { box: "size-14", paw: "size-7" },
  lg: { box: "size-20", paw: "size-9" },
  xl: { box: "h-32 w-26", paw: "size-12" },
} as const;

/**
 * The pet's photo, framed like a passport photo; a tinted paw when there's
 * none. `src` must already be authorized.
 */
export function PetAvatar({
  name,
  species,
  src,
  size = "md",
  className,
}: {
  name: string;
  species: Species;
  src?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const { box, paw } = sizes[size];
  const frame = "shrink-0 rounded-[3px] border-[3px] border-sheet ring-1 ring-stone-400/70";
  if (src) {
    return (
      // Photos come from a signed redirect, which next/image can't optimize.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={name} className={cx(box, frame, "object-cover", className)} />
    );
  }
  return (
    <span className={cx(box, frame, tones[species], "grid place-items-center", className)}>
      <PawIcon className={paw} />
    </span>
  );
}

export function petPhotoUrl(pet: { id: string; photoKey: string | null }) {
  return pet.photoKey ? `/api/pets/${pet.id}/photo?v=${pet.photoKey.slice(-8)}` : null;
}

/**
 * A passport-style document number derived from the record id, so each pet
 * has a stable, official-looking reference.
 */
export function passportNumber(id: string) {
  return `PHR-${id.slice(-8).toUpperCase()}`;
}

/** The machine-readable zone printed along the bottom of a passport data page. */
export function machineReadableLine(pet: {
  name: string;
  species: Species;
  breed: string | null;
  microchip: string | null;
}) {
  const clean = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]+/g, "<");
  const line = `P<PET<${clean(pet.name)}<<${clean(pet.breed ?? pet.species)}<<${clean(pet.microchip ?? "")}`;
  return line.padEnd(44, "<").slice(0, 44);
}
