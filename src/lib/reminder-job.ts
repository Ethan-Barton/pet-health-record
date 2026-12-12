import "server-only";
import * as Sentry from "@sentry/nextjs";
import { db } from "./db";
import { addDays, formatDate, formatRelativeDays, todayUtc } from "./dates";
import { appUrl, escapeHtml, sendEmail } from "./email";
import { REMINDER_INTERVALS, latestVaccinations, nextDoseOnOrAfter } from "./reminders";
import type { DoseFrequency } from "@/generated/prisma/enums";

export type ReminderJobResult = { scheduled: number; sent: number; failed: number; emails: number };

function leadDays() {
  const value = Number(process.env.REMINDER_LEAD_DAYS ?? 7);
  return Number.isFinite(value) && value >= 0 ? value : 7;
}

/**
 * Daily job. Step 1 records a Reminder row for anything due inside the lead
 * window; unique constraints make that idempotent. Step 2 claims unsent rows one
 * at a time (so two overlapping runs can't both send), then emails each owner one
 * digest. A failed send releases its claim so tomorrow's run retries it.
 */
export async function runReminderJob(now: Date = new Date()): Promise<ReminderJobResult> {
  const today = todayUtc(now);
  const horizon = addDays(today, leadDays());
  const owner = { remindersEnabled: true, isDemo: false };

  // ---- Step 1: schedule ----
  const dueVaccinations = await db.vaccination.findMany({
    where: { dueOn: { gte: today, lte: horizon }, pet: { owner } },
    select: { id: true, petId: true },
  });
  const petIds = [...new Set(dueVaccinations.map((v) => v.petId))];
  // A due date only counts if no later dose of the same vaccine has been logged.
  const allForPets = petIds.length
    ? await db.vaccination.findMany({
        where: { petId: { in: petIds } },
        select: { id: true, petId: true, name: true, givenOn: true, dueOn: true },
      })
    : [];
  const dueIds = new Set(dueVaccinations.map((v) => v.id));
  const vaccinationRows = [...Map.groupBy(allForPets, (v) => v.petId).values()]
    .flatMap((list) => latestVaccinations(list))
    .filter((v) => dueIds.has(v.id) && v.dueOn)
    .map((v) => ({
      petId: v.petId,
      kind: "VACCINATION" as const,
      vaccinationId: v.id,
      dueAt: v.dueOn!,
    }));

  const medications = await db.medication.findMany({
    where: {
      frequency: { in: Object.keys(REMINDER_INTERVALS) as DoseFrequency[] },
      startOn: { lte: horizon },
      OR: [{ endOn: null }, { endOn: { gte: today } }],
      pet: { owner },
    },
    select: { id: true, petId: true, startOn: true, endOn: true, frequency: true },
  });
  const medicationRows = medications.flatMap((m) => {
    const next = nextDoseOnOrAfter(m, today);
    return next && next <= horizon
      ? [{ petId: m.petId, kind: "MEDICATION" as const, medicationId: m.id, dueAt: next }]
      : [];
  });

  const { count: scheduled } = await db.reminder.createMany({
    data: [...vaccinationRows, ...medicationRows],
    skipDuplicates: true,
  });

  // ---- Step 2: send ----
  const pending = await db.reminder.findMany({
    where: { sentAt: null, dueAt: { gte: today, lte: horizon }, pet: { owner } },
    orderBy: { dueAt: "asc" },
    select: {
      id: true,
      kind: true,
      dueAt: true,
      vaccination: { select: { name: true } },
      medication: { select: { name: true, dose: true } },
      pet: {
        select: { id: true, name: true, owner: { select: { id: true, email: true, name: true } } },
      },
    },
  });

  const claimed: typeof pending = [];
  for (const reminder of pending) {
    const { count } = await db.reminder.updateMany({
      where: { id: reminder.id, sentAt: null },
      data: { sentAt: now },
    });
    if (count === 1) claimed.push(reminder);
  }

  let sent = 0;
  let failed = 0;
  let emails = 0;
  const byOwner = Map.groupBy(claimed, (r) => r.pet.owner.id);
  for (const reminders of byOwner.values()) {
    const ownerInfo = reminders[0].pet.owner;
    const lines = reminders.map((r) => {
      const what =
        r.kind === "VACCINATION"
          ? `${r.vaccination?.name} vaccination`
          : `${r.medication?.name} (${r.medication?.dose})`;
      return {
        text: `${r.pet.name}: ${what} due ${formatDate(r.dueAt)} (${formatRelativeDays(r.dueAt, now)})`,
        petId: r.pet.id,
      };
    });
    const count = reminders.length;
    try {
      await sendEmail({
        to: ownerInfo.email,
        subject: count === 1 ? `Reminder: ${lines[0].text}` : `${count} pet health items due soon`,
        text: [
          `Hi ${ownerInfo.name},`,
          "",
          "Coming up for your pets:",
          ...lines.map((l) => `- ${l.text}`),
          "",
          `View records: ${appUrl("/pets")}`,
          `Turn off reminders: ${appUrl("/settings")}`,
        ].join("\n"),
        html: `<p>Hi ${escapeHtml(ownerInfo.name)},</p><p>Coming up for your pets:</p><ul>${lines
          .map((l) => `<li><a href="${appUrl(`/pets/${l.petId}`)}">${escapeHtml(l.text)}</a></li>`)
          .join("")}</ul><p><a href="${appUrl("/settings")}">Turn off reminders</a></p>`,
      });
      sent += count;
      emails += 1;
    } catch (error) {
      console.error("Reminder email failed", error);
      Sentry.captureException(error, { tags: { job: "reminders" } });
      failed += count;
      await db.reminder.updateMany({
        where: { id: { in: reminders.map((r) => r.id) } },
        data: { sentAt: null },
      });
    }
  }

  return { scheduled, sent, failed, emails };
}
