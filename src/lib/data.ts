import "server-only";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { db } from "./db";
import { requireUser } from "./auth/current-user";
import { addDays, todayUtc } from "./dates";
import { DUE_SOON_DAYS, dueStatus, latestVaccinations, nextDoseOnOrAfter } from "./reminders";

/**
 * Data access layer: every read of a pet goes through a function that checks the
 * signed-in user owns it. Pages never query by a bare id.
 *
 * Each getter starts with `await io()`: these reads are per-request, and the
 * pages that use them do date math ("due in 5 days") that must not be frozen
 * into a prerendered shell.
 */

export async function getOwnedPet(petId: string) {
  await io();
  const user = await requireUser();
  const pet = await db.pet.findFirst({ where: { id: petId, ownerId: user.id } });
  if (!pet) notFound();
  return pet;
}

/** For writes: throws (rather than 404s) so actions can report a clean error. */
export async function assertOwnsPet(userId: string, petId: string) {
  const pet = await db.pet.findFirst({
    where: { id: petId, ownerId: userId },
    select: { id: true },
  });
  if (!pet) throw new Error("Pet not found");
}

export async function listPets() {
  await io();
  const user = await requireUser();
  return db.pet.findMany({
    where: { ownerId: user.id },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      species: true,
      breed: true,
      birthDate: true,
      photoKey: true,
      weights: { orderBy: { date: "desc" }, take: 1, select: { weightKg: true, date: true } },
    },
  });
}

export type UpcomingItem = {
  key: string;
  petId: string;
  petName: string;
  kind: "vaccination" | "medication";
  name: string;
  dueOn: Date;
  status: "overdue" | "due-soon";
};

/** Overdue and due-soon vaccinations and medication doses, for one pet or all of them. */
export async function getUpcoming(options: { petId?: string } = {}): Promise<UpcomingItem[]> {
  await io();
  const user = await requireUser();
  const today = todayUtc();
  const horizon = addDays(today, DUE_SOON_DAYS);
  const petFilter = { ownerId: user.id, ...(options.petId ? { id: options.petId } : {}) };

  const [vaccinations, medications] = await Promise.all([
    db.vaccination.findMany({
      where: { pet: petFilter },
      select: {
        id: true,
        name: true,
        givenOn: true,
        dueOn: true,
        petId: true,
        pet: { select: { name: true } },
      },
    }),
    db.medication.findMany({
      where: {
        pet: petFilter,
        startOn: { lte: horizon },
        OR: [{ endOn: null }, { endOn: { gte: today } }],
      },
      select: {
        id: true,
        name: true,
        startOn: true,
        endOn: true,
        frequency: true,
        petId: true,
        pet: { select: { name: true } },
      },
    }),
  ]);

  const items: UpcomingItem[] = [];

  const byPet = Map.groupBy(vaccinations, (v) => v.petId);
  for (const petVaccinations of byPet.values()) {
    for (const v of latestVaccinations(petVaccinations)) {
      const status = dueStatus(v.dueOn, today);
      if (v.dueOn && (status === "overdue" || status === "due-soon")) {
        items.push({
          key: `v-${v.id}`,
          petId: v.petId,
          petName: v.pet.name,
          kind: "vaccination",
          name: v.name,
          dueOn: v.dueOn,
          status,
        });
      }
    }
  }

  for (const m of medications) {
    const next = nextDoseOnOrAfter(m, today);
    if (next && next <= horizon) {
      items.push({
        key: `m-${m.id}`,
        petId: m.petId,
        petName: m.pet.name,
        kind: "medication",
        name: m.name,
        dueOn: next,
        status: "due-soon",
      });
    }
  }

  return items.sort((a, b) => a.dueOn.getTime() - b.dueOn.getTime());
}
