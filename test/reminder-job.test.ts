/**
 * Integration test: runs the real reminder job against Postgres (DATABASE_URL).
 * Only the email transport is mocked.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { addDays, todayUtc } from "@/lib/dates";

const sent: { to: string; subject: string; text: string }[] = [];
const failFor = new Set<string>();

vi.mock("@/lib/email", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/email")>();
  return {
    ...original,
    sendEmail: vi.fn(async (email: { to: string; subject: string; text: string }) => {
      if (failFor.has(email.to)) throw new Error("provider down");
      sent.push(email);
    }),
  };
});

const { db } = await import("@/lib/db");
const { runReminderJob } = await import("@/lib/reminder-job");

const SUFFIX = "@reminder-job.test";
const today = todayUtc();

async function makeOwner(
  name: string,
  options: { isDemo?: boolean; remindersEnabled?: boolean } = {},
) {
  return db.user.create({
    data: {
      email: `${name}${SUFFIX}`,
      name,
      passwordHash: "x",
      isDemo: options.isDemo ?? false,
      remindersEnabled: options.remindersEnabled ?? true,
      pets: { create: { name: `${name}'s dog`, species: "DOG" } },
    },
    include: { pets: true },
  });
}

const emailsTo = (name: string) => sent.filter((e) => e.to === `${name}${SUFFIX}`);

describe.skipIf(!process.env.DATABASE_URL)("runReminderJob", () => {
  beforeAll(async () => {
    await db.user.deleteMany({ where: { email: { endsWith: SUFFIX } } });

    const alex = await makeOwner("alex");
    const petId = alex.pets[0].id;
    await db.vaccination.createMany({
      data: [
        // Due in 3 days: should be reminded.
        { petId, name: "Rabies", givenOn: addDays(today, -362), dueOn: addDays(today, 3) },
        // Older Lepto dose due in 2 days, but a later dose was logged: superseded.
        { petId, name: "Leptospirosis", givenOn: addDays(today, -363), dueOn: addDays(today, 2) },
        { petId, name: "leptospirosis", givenOn: addDays(today, -10), dueOn: addDays(today, 355) },
        // Due outside the 7-day window.
        { petId, name: "DHPP", givenOn: addDays(today, -300), dueOn: addDays(today, 30) },
      ],
    });
    await db.medication.createMany({
      data: [
        // Monthly preventative whose next dose lands inside the window.
        {
          petId,
          name: "Heartworm chew",
          dose: "1 chew",
          frequency: "MONTHLY",
          startOn: addDays(today, 5),
        },
        // Daily medication: tracked but never emailed.
        {
          petId,
          name: "Fish oil",
          dose: "1 capsule",
          frequency: "DAILY",
          startOn: addDays(today, -30),
        },
      ],
    });

    for (const [name, options] of [
      ["demo", { isDemo: true }],
      ["optout", { remindersEnabled: false }],
      ["flaky", {}],
    ] as const) {
      const owner = await makeOwner(name, options);
      await db.vaccination.create({
        data: {
          petId: owner.pets[0].id,
          name: "Rabies",
          givenOn: addDays(today, -360),
          dueOn: addDays(today, 4),
        },
      });
    }
  });

  beforeEach(() => {
    sent.length = 0;
  });

  afterAll(async () => {
    await db.user.deleteMany({ where: { email: { endsWith: SUFFIX } } });
    await db.$disconnect();
  });

  it("emails one digest with only the items that are due", async () => {
    failFor.add(`flaky${SUFFIX}`);
    await runReminderJob();

    const [email, ...rest] = emailsTo("alex");
    expect(rest).toHaveLength(0);
    expect(email.subject).toBe("2 pet health items due soon");
    expect(email.text).toContain("Rabies vaccination");
    expect(email.text).toContain("Heartworm chew");
    expect(email.text).not.toContain("Leptospirosis");
    expect(email.text).not.toContain("DHPP");
    expect(email.text).not.toContain("Fish oil");
  });

  it("skips the demo account and owners who turned reminders off", () => {
    // Checked against the first run's state: nothing was recorded for them.
    return expect(
      db.reminder.count({
        where: { pet: { owner: { email: { in: [`demo${SUFFIX}`, `optout${SUFFIX}`] } } } },
      }),
    ).resolves.toBe(0);
  });

  it("releases reminders whose email failed, and doesn't resend sent ones", async () => {
    const flaky = await db.reminder.findMany({
      where: { pet: { owner: { email: `flaky${SUFFIX}` } } },
    });
    expect(flaky).toHaveLength(1);
    expect(flaky[0].sentAt).toBeNull();

    failFor.clear();
    await runReminderJob();
    expect(emailsTo("flaky")).toHaveLength(1);
    expect(emailsTo("alex")).toHaveLength(0);
  });

  it("is idempotent when run again", async () => {
    await runReminderJob();
    expect(emailsTo("alex")).toHaveLength(0);
    expect(emailsTo("flaky")).toHaveLength(0);
  });
});
