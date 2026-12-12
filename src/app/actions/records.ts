"use server";

import { db } from "@/lib/db";
import { requireWriter } from "@/lib/auth/current-user";
import { assertOwnsPet } from "@/lib/data";
import { handleAction, handleForm, revalidatePets } from "@/lib/action";
import {
  medicationSchema,
  vaccinationSchema,
  weightSchema,
  type FormState,
} from "@/lib/validation";

async function ownerOf(petId: string) {
  const user = await requireWriter();
  await assertOwnsPet(user.id, petId);
  return user;
}

// ---------- Weight ----------

export async function addWeight(
  petId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, weightSchema, async (data) => {
    await ownerOf(petId);
    await db.weightEntry.create({ data: { ...data, petId } });
    revalidatePets();
    return { ok: true, message: "Weight saved." };
  });
}

export async function deleteWeight(petId: string, id: string): Promise<FormState> {
  return handleAction(async () => {
    await ownerOf(petId);
    await db.weightEntry.deleteMany({ where: { id, petId } });
    revalidatePets();
  });
}

// ---------- Vaccinations ----------

export async function addVaccination(
  petId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, vaccinationSchema, async (data) => {
    await ownerOf(petId);
    await db.vaccination.create({ data: { ...data, petId } });
    revalidatePets();
    return { ok: true, message: "Vaccination saved." };
  });
}

export async function updateVaccination(
  petId: string,
  id: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, vaccinationSchema, async (data) => {
    await ownerOf(petId);
    await db.$transaction([
      db.vaccination.update({ where: { id, petId }, data }),
      // Drop any unsent reminder for the old due date; the daily job reschedules.
      db.reminder.deleteMany({ where: { vaccinationId: id, sentAt: null } }),
    ]);
    revalidatePets();
    return { ok: true, message: "Vaccination updated." };
  });
}

export async function deleteVaccination(petId: string, id: string): Promise<FormState> {
  return handleAction(async () => {
    await ownerOf(petId);
    await db.vaccination.deleteMany({ where: { id, petId } });
    revalidatePets();
  });
}

// ---------- Medications ----------

export async function addMedication(
  petId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, medicationSchema, async (data) => {
    await ownerOf(petId);
    await db.medication.create({ data: { ...data, petId } });
    revalidatePets();
    return { ok: true, message: "Medication saved." };
  });
}

export async function updateMedication(
  petId: string,
  id: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, medicationSchema, async (data) => {
    await ownerOf(petId);
    await db.$transaction([
      db.medication.update({ where: { id, petId }, data }),
      db.reminder.deleteMany({ where: { medicationId: id, sentAt: null } }),
    ]);
    revalidatePets();
    return { ok: true, message: "Medication updated." };
  });
}

export async function deleteMedication(petId: string, id: string): Promise<FormState> {
  return handleAction(async () => {
    await ownerOf(petId);
    await db.medication.deleteMany({ where: { id, petId } });
    revalidatePets();
  });
}
