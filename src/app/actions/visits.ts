"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { db } from "@/lib/db";
import { DemoReadOnlyError, requireWriter } from "@/lib/auth/current-user";
import { assertOwnsPet } from "@/lib/data";
import { handleAction, handleForm, revalidatePets, UserFacingError } from "@/lib/action";
import { newStorageKey, storage } from "@/lib/storage";
import { validateUpload, type UploadKind } from "@/lib/uploads";
import { visitSchema, type FormState } from "@/lib/validation";

export async function createVisit(
  petId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  let visitId = "";
  const result = await handleForm(formData, visitSchema, async (data) => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    visitId = (await db.vetVisit.create({ data: { ...data, petId } })).id;
    revalidatePets();
  });
  // Land on the visit so the owner can attach the discharge paperwork next.
  if (result.ok) redirect(`/pets/${petId}/visits/${visitId}`);
  return result;
}

export async function updateVisit(
  petId: string,
  visitId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, visitSchema, async (data) => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    await db.vetVisit.update({ where: { id: visitId, petId }, data });
    revalidatePets();
    return { ok: true, message: "Visit updated." };
  });
}

export async function deleteVisit(petId: string, visitId: string): Promise<FormState> {
  const result = await handleAction(async () => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    const files = await db.attachment.findMany({ where: { visitId }, select: { fileKey: true } });
    await db.vetVisit.delete({ where: { id: visitId, petId } });
    await Promise.allSettled(files.map((f) => storage().remove(f.fileKey)));
    revalidatePets();
  });
  if (result.ok) redirect(`/pets/${petId}/visits`);
  return result;
}

// ---------- Uploads ----------

type FileInfo = { fileName: string; contentType: string; size: number };
export type UploadTicket = { ok: true; url: string; key: string } | { ok: false; error: string };

async function ownedVisit(userId: string, visitId: string) {
  const visit = await db.vetVisit.findFirst({
    where: { id: visitId, pet: { ownerId: userId } },
    select: { id: true, petId: true },
  });
  if (!visit) throw new UserFacingError("Visit not found.");
  return visit;
}

/**
 * Step 1 of an upload: validate the file's type and size, then hand back a
 * short-lived URL the browser PUTs the file to directly.
 */
export async function requestUpload(
  kind: UploadKind,
  targetId: string,
  file: FileInfo,
): Promise<UploadTicket> {
  try {
    const user = await requireWriter();
    const problem = validateUpload(kind, file);
    if (problem) return { ok: false, error: problem };
    let key: string;
    if (kind === "attachment") {
      await ownedVisit(user.id, targetId);
      key = newStorageKey("visits", targetId);
    } else {
      await assertOwnsPet(user.id, targetId);
      key = newStorageKey("pets", targetId);
    }
    const url = await storage().createUploadUrl(key, file.contentType, file.size);
    return { ok: true, url, key };
  } catch (error) {
    unstable_rethrow(error);
    const safe = error instanceof UserFacingError || error instanceof DemoReadOnlyError;
    if (!safe) console.error(error);
    return { ok: false, error: safe ? (error as Error).message : "Upload failed. Try again." };
  }
}

/** Step 2: confirm the object landed with the promised size, then record it. */
export async function confirmUpload(
  kind: UploadKind,
  targetId: string,
  key: string,
  file: FileInfo,
): Promise<FormState> {
  return handleAction(async () => {
    const user = await requireWriter();
    const scope = kind === "attachment" ? "visits" : "pets";
    if (!key.startsWith(`${scope}/${targetId}/`))
      throw new UserFacingError("Upload doesn't match this record.");
    const problem = validateUpload(kind, file);
    if (problem) throw new UserFacingError(problem);
    const size = await storage().getSize(key);
    if (size === null || size !== file.size)
      throw new UserFacingError("The upload didn't finish. Try again.");

    if (kind === "attachment") {
      await ownedVisit(user.id, targetId);
      await db.attachment.create({
        data: {
          visitId: targetId,
          fileKey: key,
          fileName: file.fileName.slice(0, 200),
          contentType: file.contentType,
          size: file.size,
        },
      });
    } else {
      await assertOwnsPet(user.id, targetId);
      const previous = await db.pet.findUnique({
        where: { id: targetId },
        select: { photoKey: true },
      });
      await db.pet.update({ where: { id: targetId }, data: { photoKey: key } });
      if (previous?.photoKey)
        await storage()
          .remove(previous.photoKey)
          .catch(() => {});
    }
    revalidatePets();
  });
}

export async function deleteAttachment(attachmentId: string): Promise<FormState> {
  return handleAction(async () => {
    const user = await requireWriter();
    const attachment = await db.attachment.findFirst({
      where: { id: attachmentId, visit: { pet: { ownerId: user.id } } },
      select: { id: true, fileKey: true },
    });
    if (!attachment) throw new UserFacingError("File not found.");
    await db.attachment.delete({ where: { id: attachment.id } });
    await storage()
      .remove(attachment.fileKey)
      .catch(() => {});
    revalidatePets();
  });
}

export async function removePetPhoto(petId: string): Promise<FormState> {
  return handleAction(async () => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    const previous = await db.pet.findUnique({ where: { id: petId }, select: { photoKey: true } });
    await db.pet.update({ where: { id: petId }, data: { photoKey: null } });
    if (previous?.photoKey)
      await storage()
        .remove(previous.photoKey)
        .catch(() => {});
    revalidatePets();
  });
}
