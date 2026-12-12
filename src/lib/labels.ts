import type { DoseFrequency, Sex, Species } from "@/generated/prisma/enums";

export const SPECIES_LABELS: Record<Species, string> = {
  DOG: "Dog",
  CAT: "Cat",
  RABBIT: "Rabbit",
  BIRD: "Bird",
  REPTILE: "Reptile",
  SMALL_MAMMAL: "Small mammal",
  OTHER: "Other",
};

export const SEX_LABELS: Record<Sex, string> = {
  MALE: "Male",
  FEMALE: "Female",
  UNKNOWN: "Unknown",
};

export const FREQUENCY_LABELS: Record<DoseFrequency, string> = {
  ONCE: "Single dose",
  TWICE_DAILY: "Twice daily",
  DAILY: "Daily",
  WEEKLY: "Weekly",
  EVERY_2_WEEKS: "Every 2 weeks",
  MONTHLY: "Monthly",
  EVERY_3_MONTHS: "Every 3 months",
  EVERY_6_MONTHS: "Every 6 months",
  YEARLY: "Yearly",
  AS_NEEDED: "As needed",
};

export const KG_PER_LB = 0.45359237;

export function formatWeight(kg: number): string {
  const lb = kg / KG_PER_LB;
  return `${kg.toFixed(kg < 10 ? 2 : 1)} kg (${lb.toFixed(1)} lb)`;
}
