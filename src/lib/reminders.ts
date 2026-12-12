import type { DoseFrequency } from "@/generated/prisma/enums";
import { addDays, addMonths, daysBetween } from "./dates";

type Interval = { days: number } | { months: number };

/**
 * Dosing intervals that get emailed reminders. Daily and weekly medications are
 * tracked but not reminded: an email every day or week would be noise, while
 * monthly preventatives (heartworm, flea and tick) are the ones owners forget.
 */
export const REMINDER_INTERVALS: Partial<Record<DoseFrequency, Interval>> = {
  EVERY_2_WEEKS: { days: 14 },
  MONTHLY: { months: 1 },
  EVERY_3_MONTHS: { months: 3 },
  EVERY_6_MONTHS: { months: 6 },
  YEARLY: { months: 12 },
};

export function isRemindableFrequency(frequency: DoseFrequency): boolean {
  return frequency in REMINDER_INTERVALS;
}

function doseAt(startOn: Date, interval: Interval, n: number): Date {
  // Always step from the start date so month-end clamping never drifts.
  return "days" in interval
    ? addDays(startOn, interval.days * n)
    : addMonths(startOn, interval.months * n);
}

/**
 * The first scheduled dose on or after `from`, or null when the frequency has no
 * schedule or the course has ended.
 */
export function nextDoseOnOrAfter(
  medication: { startOn: Date; endOn: Date | null; frequency: DoseFrequency },
  from: Date,
): Date | null {
  const interval = REMINDER_INTERVALS[medication.frequency];
  if (!interval) return null;

  const elapsedDays = daysBetween(medication.startOn, from);
  let n = 0;
  if (elapsedDays > 0) {
    // Skip ahead using the longest possible step (31-day months), so the
    // estimate is a lower bound, then walk forward to the exact dose.
    const maxStepDays = "days" in interval ? interval.days : interval.months * 31;
    n = Math.max(0, Math.floor(elapsedDays / maxStepDays) - 1);
  }
  let dose = doseAt(medication.startOn, interval, n);
  while (dose < from) {
    n += 1;
    dose = doseAt(medication.startOn, interval, n);
  }
  if (medication.endOn && dose > medication.endOn) return null;
  return dose;
}

export type VaccinationLike = {
  id: string;
  name: string;
  givenOn: Date;
  dueOn: Date | null;
};

function vaccineKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Keeps only the most recent dose of each vaccine. Once a booster is logged,
 * the previous dose's due date no longer matters.
 */
export function latestVaccinations<T extends VaccinationLike>(vaccinations: T[]): T[] {
  const latest = new Map<string, T>();
  for (const vaccination of vaccinations) {
    const key = vaccineKey(vaccination.name);
    const current = latest.get(key);
    if (!current || vaccination.givenOn > current.givenOn) latest.set(key, vaccination);
  }
  return [...latest.values()];
}

export type DueStatus = "overdue" | "due-soon" | "current" | "none";

export const DUE_SOON_DAYS = 30;

export function dueStatus(dueOn: Date | null, today: Date): DueStatus {
  if (!dueOn) return "none";
  const days = daysBetween(today, dueOn);
  if (days < 0) return "overdue";
  if (days <= DUE_SOON_DAYS) return "due-soon";
  return "current";
}
