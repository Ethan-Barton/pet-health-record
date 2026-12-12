import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeftIcon, PencilIcon } from "@/components/icons";
import { PassportDataPage } from "@/components/passport-page";
import { petPhotoUrl } from "@/components/pet-avatar";
import { PetTabs } from "@/components/pet-tabs";
import { ButtonLink, Skeleton } from "@/components/ui";
import { getOwnedPet } from "@/lib/data";

export default function PetLayout({ children, params }: LayoutProps<"/pets/[petId]">) {
  return (
    <>
      <Link
        href="/pets"
        className="label-mono -ml-1 inline-flex items-center gap-1.5 px-1 py-1 text-stone-500 transition hover:text-stone-900"
      >
        <ArrowLeftIcon className="size-3.5" />
        All pets
      </Link>
      <Suspense fallback={<Skeleton className="mt-3 mb-8 h-72 w-full" />}>
        <PetHeader params={params} />
      </Suspense>
      {children}
    </>
  );
}

async function PetHeader({ params }: { params: Promise<{ petId: string }> }) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  return (
    <div className="mt-3 mb-8">
      <PassportDataPage
        pet={pet}
        photoSrc={petPhotoUrl(pet)}
        action={
          <ButtonLink href={`/pets/${pet.id}/edit`} variant="secondary">
            <PencilIcon className="size-3.5" />
            Edit details
          </ButtonLink>
        }
        footer={
          <div className="border-b border-stone-300 px-3 sm:px-5">
            <PetTabs petId={pet.id} />
          </div>
        }
      />
    </div>
  );
}
