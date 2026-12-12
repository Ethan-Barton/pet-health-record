import type { Species } from "@/generated/prisma/enums";
import { cx } from "./ui";
import { PawIcon } from "./logo";

const tones: Record<Species, string> = {
  DOG: "bg-amber-100 text-amber-700",
  CAT: "bg-sky-100 text-sky-700",
  RABBIT: "bg-rose-100 text-rose-700",
  BIRD: "bg-lime-100 text-lime-700",
  REPTILE: "bg-emerald-100 text-emerald-700",
  SMALL_MAMMAL: "bg-orange-100 text-orange-700",
  OTHER: "bg-stone-200 text-stone-700",
};

/** The pet's photo when there is one, else a tinted paw. `src` must already be authorized. */
export function PetAvatar({
  name,
  species,
  src,
  size = "md",
}: {
  name: string;
  species: Species;
  src?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const dimensions = { sm: "size-10", md: "size-14", lg: "size-20" }[size];
  if (src) {
    return (
      // Photos come from a signed redirect, which next/image can't optimize.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className={cx(dimensions, "shrink-0 rounded-full object-cover ring-2 ring-white")}
      />
    );
  }
  return (
    <span
      className={cx(
        dimensions,
        tones[species],
        "grid shrink-0 place-items-center rounded-full ring-2 ring-white",
      )}
    >
      <PawIcon className={size === "lg" ? "size-9" : "size-6"} />
    </span>
  );
}

export function petPhotoUrl(pet: { id: string; photoKey: string | null }) {
  return pet.photoKey ? `/api/pets/${pet.id}/photo?v=${pet.photoKey.slice(-8)}` : null;
}
