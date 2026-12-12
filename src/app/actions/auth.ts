"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { handleForm, UserFacingError } from "@/lib/action";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroyAllSessions, destroySession } from "@/lib/auth/session";
import { generateToken, hashToken } from "@/lib/auth/tokens";
import { appUrl, escapeHtml, sendEmail } from "@/lib/email";
import {
  emailSchema,
  logInSchema,
  resetPasswordSchema,
  signUpSchema,
  type FormState,
} from "@/lib/validation";
import { z } from "zod";

const RESET_TTL_MS = 60 * 60 * 1000;

// Verifying against a dummy hash when the email is unknown keeps the response
// time the same, so timing doesn't reveal which emails have accounts.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hashPassword("dummy-password-for-timing"));

export async function signUp(_state: FormState, formData: FormData): Promise<FormState> {
  const result = await handleForm(formData, signUpSchema, async ({ name, email, password }) => {
    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (existing)
      throw new UserFacingError("An account with this email already exists. Try logging in.");
    const user = await db.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });
    await createSession(user.id);
  });
  if (result.ok) redirect("/pets");
  return result;
}

export async function logIn(_state: FormState, formData: FormData): Promise<FormState> {
  const result = await handleForm(formData, logInSchema, async ({ email, password }) => {
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true, isDemo: true },
    });
    const valid =
      user && !user.isDemo
        ? await verifyPassword(password, user.passwordHash)
        : await verifyPassword(password, await getDummyHash()).then(() => false);
    if (!user || !valid) throw new UserFacingError("Email or password is incorrect.");
    await createSession(user.id);
  });
  if (result.ok) redirect("/pets");
  return result;
}

export async function logInAsDemo(): Promise<void> {
  const demo = await db.user.findFirst({
    where: { email: process.env.DEMO_EMAIL ?? "demo@example.com", isDemo: true },
    select: { id: true },
  });
  if (!demo) redirect("/login?demo=unavailable");
  await createSession(demo.id);
  redirect("/pets");
}

export async function logOut(): Promise<void> {
  await destroySession();
  redirect("/login");
}

export async function requestPasswordReset(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return handleForm(formData, z.object({ email: emailSchema }), async ({ email }) => {
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, isDemo: true },
    });
    if (user && !user.isDemo) {
      const token = generateToken();
      await db.$transaction([
        db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
        db.passwordResetToken.create({
          data: {
            id: hashToken(token),
            userId: user.id,
            expiresAt: new Date(Date.now() + RESET_TTL_MS),
          },
        }),
      ]);
      const link = appUrl(`/reset-password/${token}`);
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        text: `Hi ${user.name},\n\nReset your password with this link. It expires in 1 hour.\n\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p><a href="${link}">Reset your password</a>. The link expires in 1 hour.</p><p>If you didn't ask for this, you can ignore this email.</p>`,
      });
    }
    // Same answer whether or not the account exists.
    return { ok: true, message: "If that email has an account, a reset link is on its way." };
  });
}

export async function resetPassword(
  token: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = await handleForm(formData, resetPasswordSchema, async ({ password }) => {
    const record = await db.passwordResetToken.findUnique({ where: { id: hashToken(token) } });
    if (!record || record.expiresAt <= new Date()) {
      throw new UserFacingError(
        "This reset link has expired or was already used. Request a new one.",
      );
    }
    await db.$transaction([
      db.user.update({
        where: { id: record.userId },
        data: { passwordHash: await hashPassword(password) },
      }),
      db.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
    ]);
    // A reset signs out every other device, in case the old password leaked.
    await destroyAllSessions(record.userId);
    await createSession(record.userId);
  });
  if (result.ok) redirect("/pets");
  return result;
}
