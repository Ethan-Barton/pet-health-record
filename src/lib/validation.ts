import { z } from "zod";
import { DoseFrequency, Sex, Species } from "@/generated/prisma/enums";
import { parseDateOnly, todayUtc } from "./dates";
import { KG_PER_LB } from "./labels";

/** Turns FormData into a plain object; empty strings stay empty for Zod to handle. */
export function formToObject(formData: FormData): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) result[key] = value;
  }
  return result;
}

const requiredText = (label: string, max = 120) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

const optionalText = (max = 2000) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .optional()
    .transform((value) => (value ? value : null));

const requiredDate = (label: string) =>
  z.string({ error: `${label} is required` }).transform((value, ctx) => {
    const date = parseDateOnly(value.trim());
    if (!date) {
      ctx.addIssue({ code: "custom", message: `${label} must be a valid date` });
      return z.NEVER;
    }
    return date;
  });

const optionalDate = (label: string) =>
  z
    .string()
    .optional()
    .transform((value, ctx) => {
      if (!value?.trim()) return null;
      const date = parseDateOnly(value.trim());
      if (!date) {
        ctx.addIssue({ code: "custom", message: `${label} must be a valid date` });
        return z.NEVER;
      }
      return date;
    });

const notInFuture = (date: Date | null) => !date || date <= todayUtc();

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(200, "Use 200 characters or fewer");

export const signUpSchema = z.object({
  name: requiredText("Name", 80),
  email: emailSchema,
  password: passwordSchema,
});

export const logInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((data) => data.password === data.confirm, {
    message: "Passwords don't match",
    path: ["confirm"],
  });

export const petSchema = z.object({
  name: requiredText("Name", 60),
  species: z.enum(Species, { error: "Choose a species" }),
  breed: optionalText(80),
  birthDate: optionalDate("Birth date").refine(notInFuture, "Birth date can't be in the future"),
  sex: z.enum(Sex).default("UNKNOWN"),
  neutered: z
    .string()
    .optional()
    .transform((value) => value === "on" || value === "true"),
  microchip: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value.replace(/\s+/g, "") : null))
    .refine(
      (value) => value === null || /^[A-Za-z0-9]{9,15}$/.test(value),
      "Microchip numbers are 9 to 15 letters or digits",
    ),
  notes: optionalText(2000),
});

export const weightSchema = z
  .object({
    date: requiredDate("Date").refine((date) => notInFuture(date), "Date can't be in the future"),
    weight: z.coerce
      .number({ error: "Enter a weight" })
      .positive("Weight must be more than zero")
      .max(2000, "That weight looks too high"),
    unit: z.enum(["kg", "lb"]).default("kg"),
  })
  .transform(({ date, weight, unit }) => ({
    date,
    weightKg: Math.round((unit === "lb" ? weight * KG_PER_LB : weight) * 100) / 100,
  }));

export const vaccinationSchema = z
  .object({
    name: requiredText("Vaccine", 80),
    givenOn: requiredDate("Date given"),
    dueOn: optionalDate("Next due date"),
    clinic: optionalText(120),
    notes: optionalText(1000),
  })
  .refine((data) => !data.dueOn || data.dueOn > data.givenOn, {
    message: "Next due date must be after the date given",
    path: ["dueOn"],
  });

export const medicationSchema = z
  .object({
    name: requiredText("Medication", 80),
    dose: requiredText("Dose", 80),
    frequency: z.enum(DoseFrequency, { error: "Choose how often it's given" }),
    startOn: requiredDate("Start date"),
    endOn: optionalDate("End date"),
    notes: optionalText(1000),
  })
  .refine((data) => !data.endOn || data.endOn >= data.startOn, {
    message: "End date can't be before the start date",
    path: ["endOn"],
  });

export const visitSchema = z.object({
  date: requiredDate("Visit date"),
  clinic: requiredText("Clinic", 120),
  reason: requiredText("Reason", 160),
  notes: optionalText(5000),
});

export const shareLinkSchema = z.object({
  label: optionalText(80),
  days: z.coerce
    .number()
    .int()
    .refine((d) => [1, 7, 30, 90].includes(d), "Choose an expiry"),
});

export type FieldErrors = Record<string, string[] | undefined>;

export type FormState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: FieldErrors;
  values?: Record<string, string>;
};

export function fieldErrorsOf(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}
