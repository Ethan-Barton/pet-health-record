import type { Metadata } from "next";
import { deletePet, updatePet } from "@/app/actions/pets";
import { removePetPhoto } from "@/app/actions/visits";
import { ActionButton } from "@/components/form";
import { PetForm } from "@/components/pet-form";
import { FileUpload } from "@/components/file-upload";
import { Card, CardHeader } from "@/components/ui";
import { getOwnedPet } from "@/lib/data";
import { PHOTO_TYPES } from "@/lib/uploads";

export const metadata: Metadata = { title: "Edit pet" };

export default async function EditPetPage({ params }: PageProps<"/pets/[petId]/edit">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader title="Details" />
        <PetForm action={updatePet.bind(null, pet.id)} pet={pet} submitLabel="Save changes" />
      </Card>

      <Card>
        <CardHeader title="Photo" description="JPEG, PNG or WebP, up to 5 MB." />
        <div className="flex flex-wrap items-center gap-3">
          <FileUpload
            kind="photo"
            targetId={pet.id}
            accept={PHOTO_TYPES.join(",")}
            label={pet.photoKey ? "Replace photo" : "Upload photo"}
          />
          {pet.photoKey ? (
            <ActionButton action={removePetPhoto.bind(null, pet.id)} variant="ghost">
              Remove photo
            </ActionButton>
          ) : null}
        </div>
      </Card>

      <Card className="border-red-200">
        <CardHeader
          title="Delete this pet"
          description="Removes the whole record, including visits, files and share links. This can't be undone."
        />
        <ActionButton
          action={deletePet.bind(null, pet.id)}
          confirm={`Delete ${pet.name}'s entire record? This can't be undone.`}
          variant="secondary"
          className="border-red-300 text-red-700 hover:bg-red-50"
        >
          Delete {pet.name}
        </ActionButton>
      </Card>
    </div>
  );
}
