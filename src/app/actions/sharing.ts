"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, requireWriter } from "@/lib/auth/current-user";
import { assertOwnsPet } from "@/lib/data";
import { generateToken } from "@/lib/auth/tokens";
import { handleAction, handleForm, revalidatePets } from "@/lib/action";
import { addDays } from "@/lib/dates";
import { shareLinkSchema, type FormState } from "@/lib/validation";

export async function createShareLink(
  petId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, shareLinkSchema, async ({ label, days }) => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    await db.shareLink.create({
      data: { petId, label, token: generateToken(), expiresAt: addDays(new Date(), days) },
    });
    revalidatePets();
    return { ok: true, message: "Link created. Copy it below." };
  });
}

export async function revokeShareLink(petId: string, linkId: string): Promise<FormState> {
  return handleAction(async () => {
    const user = await requireWriter();
    await assertOwnsPet(user.id, petId);
    await db.shareLink.updateMany({
      where: { id: linkId, petId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    revalidatePets();
  });
}

export async function setRemindersEnabled(enabled: boolean): Promise<FormState> {
  return handleAction(async () => {
    const user = await requireUser();
    if (user.isDemo) return { error: "The demo account is read-only." };
    await db.user.update({ where: { id: user.id }, data: { remindersEnabled: enabled } });
    revalidatePath("/settings");
  });
}
