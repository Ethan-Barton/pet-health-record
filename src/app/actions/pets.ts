"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireWriter } from "@/lib/auth/current-user";
import { assertOwnsPet } from "@/lib/data";
import { handleAction, handleForm, revalidatePets } from "@/lib/action";
import { storage } from "@/lib/storage";
import { petSchema, type FormState } from "@/lib/validation";

export async function createPet(_state: FormState, formData: FormData): Promise<FormState> {
  let petId = "";
  const result = await handleForm(formData, petSchema, async (data) => {
    const user = await requireWriter();
    const pet = await db.pet.create({ data: { ...data, ownerId: user.id } });
    petId = pet.id;
    revalidatePets();
  });
  if (result.ok) redirect(`/pets/${petId}`);
  return result;
}

export async function updatePet(
  petId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = await handleForm(formData, petSchema, async (data) => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    await db.pet.update({ where: { id: petId }, data });
    revalidatePets();
  });
  if (result.ok) redirect(`/pets/${petId}`);
  return result;
}

export async function deletePet(petId: string): Promise<FormState> {
  const result = await handleAction(async () => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    const files = await db.attachment.findMany({
      where: { visit: { petId } },
      select: { fileKey: true },
    });
    const pet = await db.pet.delete({ where: { id: petId }, select: { photoKey: true } });
    // Rows cascade in the database; stored files are removed after the delete commits.
    const keys = [...files.map((f) => f.fileKey), ...(pet.photoKey ? [pet.photoKey] : [])];
    await Promise.allSettled(keys.map((key) => storage().remove(key)));
    revalidatePets();
  });
  if (result.ok) redirect("/pets");
  return result;
}
