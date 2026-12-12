import Link from "next/link";
import { Suspense } from "react";
import { PetAvatar, petPhotoUrl } from "@/components/pet-avatar";
import { PetTabs } from "@/components/pet-tabs";
import { ButtonLink, Skeleton } from "@/components/ui";
import { getOwnedPet } from "@/lib/data";
import { formatAge } from "@/lib/dates";
import { SEX_LABELS, SPECIES_LABELS } from "@/lib/labels";

export default function PetLayout({ children, params }: LayoutProps<"/pets/[petId]">) {
  return (
    <>
      <Link href="/pets" className="text-sm text-stone-500 hover:text-stone-800">
        ← All pets
      </Link>
      <Suspense fallback={<Skeleton className="mt-3 mb-6 h-28 w-full" />}>
        <PetHeader params={params} />
      </Suspense>
      {children}
    </>
  );
}

async function PetHeader({ params }: { params: Promise<{ petId: string }> }) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const facts = [
    pet.breed
      ? `${pet.breed} ${SPECIES_LABELS[pet.species].toLowerCase()}`
      : SPECIES_LABELS[pet.species],
    pet.sex !== "UNKNOWN"
      ? `${SEX_LABELS[pet.sex]}${pet.neutered ? (pet.sex === "MALE" ? ", neutered" : ", spayed") : ""}`
      : null,
    pet.birthDate ? formatAge(pet.birthDate) : null,
  ].filter(Boolean);

  return (
    <div className="mt-3 mb-6 border-b border-stone-200">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
        <div className="flex items-center gap-4">
          <PetAvatar name={pet.name} species={pet.species} src={petPhotoUrl(pet)} size="lg" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{pet.name}</h1>
            <p className="text-sm text-stone-500">{facts.join(" · ")}</p>
          </div>
        </div>
        <ButtonLink href={`/pets/${pet.id}/edit`} variant="secondary">
          Edit details
        </ButtonLink>
      </div>
      <PetTabs petId={pet.id} />
    </div>
  );
}
