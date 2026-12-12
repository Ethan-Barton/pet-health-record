/**
 * Seeds a demo account and a local dev account with realistic records.
 *
 *   npm run db:seed                      demo + dev accounts
 *   SEED_LOAD_USERS=2000 npm run db:seed also bulk users for load testing
 *
 * Dates are relative to today, so the demo always has something due soon.
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import type { DoseFrequency, Species } from "../src/generated/prisma/enums";
import { hashPassword } from "../src/lib/auth/password";
import { addDays, addMonths, todayUtc } from "../src/lib/dates";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const today = todayUtc();
const daysAgo = (n: number) => addDays(today, -n);
const monthsAgo = (n: number) => addMonths(today, -n);

/** Local-only login for trying writes. Documented in the README. */
const DEV_EMAIL = "owner@example.com";
const DEV_PASSWORD = "local-dev-password";

type PetSeed = {
  pet: Omit<Prisma.PetUncheckedCreateInput, "ownerId">;
  weights: [monthsBack: number, kg: number][];
  /** dueInDays is relative to today (negative = overdue), so the demo always shows every status. */
  vaccinations: { name: string; givenDaysAgo: number; dueInDays: number | null; clinic: string }[];
  medications: {
    name: string;
    dose: string;
    frequency: DoseFrequency;
    startDaysAgo: number;
    lengthDays?: number;
    notes?: string;
  }[];
  visits: { daysAgo: number; clinic: string; reason: string; notes: string }[];
};

const CLINIC = "Riverside Animal Hospital";
const EMERGENCY = "Northside Emergency Vet";

const demoPets: PetSeed[] = [
  {
    pet: {
      name: "Biscuit",
      species: "DOG",
      breed: "Golden Retriever",
      birthDate: addMonths(today, -62),
      sex: "MALE",
      neutered: true,
      microchip: "985112004567321",
      notes: "Allergic to chicken. Gets anxious at the vet; a muzzle helps for nail trims.",
    },
    weights: [
      [24, 31.8],
      [21, 32.4],
      [18, 33.1],
      [15, 33.9],
      [12, 34.6],
      [9, 34.0],
      [6, 33.2],
      [4, 32.7],
      [2, 32.1],
      [0, 31.9],
    ],
    vaccinations: [
      { name: "Rabies", givenDaysAgo: 1070, dueInDays: 25, clinic: CLINIC },
      { name: "DHPP", givenDaysAgo: 750, dueInDays: 345, clinic: CLINIC },
      { name: "Leptospirosis", givenDaysAgo: 725, dueInDays: -360, clinic: CLINIC },
      { name: "Leptospirosis", givenDaysAgo: 360, dueInDays: 5, clinic: CLINIC },
      { name: "Bordetella", givenDaysAgo: 180, dueInDays: 185, clinic: CLINIC },
    ],
    medications: [
      {
        name: "Heartworm preventative (ivermectin/pyrantel)",
        dose: "1 chewable, 51-100 lb",
        frequency: "MONTHLY",
        startDaysAgo: 418,
      },
      {
        name: "Flea and tick chewable (afoxolaner)",
        dose: "1 chewable, 60-121 lb",
        frequency: "MONTHLY",
        startDaysAgo: 402,
      },
      {
        name: "Carprofen",
        dose: "75 mg",
        frequency: "TWICE_DAILY",
        startDaysAgo: 60,
        lengthDays: 10,
        notes: "After the limping episode; give with food.",
      },
    ],
    visits: [
      {
        daysAgo: 370,
        clinic: CLINIC,
        reason: "Annual wellness exam",
        notes: "Healthy. Weight up slightly; reduce kibble by 1/4 cup. Lepto booster given.",
      },
      {
        daysAgo: 182,
        clinic: CLINIC,
        reason: "Ear infection, left ear",
        notes:
          "Yeast on cytology. Ear drops 7 days, recheck if not resolved. Likely allergy-related.",
      },
      {
        daysAgo: 60,
        clinic: EMERGENCY,
        reason: "Limping on right hind leg",
        notes: "No fracture on X-ray. Soft-tissue strain. Rest 2 weeks, carprofen 10 days.",
      },
    ],
  },
  {
    pet: {
      name: "Miso",
      species: "CAT",
      breed: "Domestic Shorthair",
      birthDate: addMonths(today, -41),
      sex: "FEMALE",
      neutered: true,
      microchip: "900215001234567",
      notes: "Indoor only. Hides under the bed after visits; give her space.",
    },
    weights: [
      [18, 3.9],
      [12, 4.2],
      [8, 4.4],
      [5, 4.5],
      [2, 4.6],
      [0, 4.6],
    ],
    vaccinations: [
      { name: "FVRCP", givenDaysAgo: 368, dueInDays: -3, clinic: CLINIC },
      { name: "Rabies", givenDaysAgo: 340, dueInDays: 25, clinic: CLINIC },
    ],
    medications: [
      {
        name: "Topical flea and heartworm (selamectin)",
        dose: "1 tube, 5.1-15 lb",
        frequency: "MONTHLY",
        startDaysAgo: 300,
      },
      {
        name: "Buprenorphine",
        dose: "0.1 mL in cheek",
        frequency: "TWICE_DAILY",
        startDaysAgo: 120,
        lengthDays: 4,
        notes: "Pain relief after dental cleaning.",
      },
    ],
    visits: [
      {
        daysAgo: 360,
        clinic: CLINIC,
        reason: "Annual wellness exam and vaccines",
        notes: "Healthy. Mild tartar; plan dental cleaning in the spring.",
      },
      {
        daysAgo: 120,
        clinic: CLINIC,
        reason: "Dental cleaning",
        notes: "Two resorptive lesions; extracted lower premolars. Soft food 1 week.",
      },
    ],
  },
  {
    pet: {
      name: "Clover",
      species: "RABBIT",
      breed: "Holland Lop",
      birthDate: addMonths(today, -20),
      sex: "FEMALE",
      neutered: true,
      notes: "Unlimited timothy hay. Watch for reduced droppings (GI stasis risk).",
    },
    weights: [
      [14, 1.4],
      [10, 1.6],
      [6, 1.7],
      [3, 1.75],
      [0, 1.8],
    ],
    vaccinations: [
      { name: "RHDV2", givenDaysAgo: 300, dueInDays: 65, clinic: "Exotic Pet Clinic" },
    ],
    medications: [],
    visits: [
      {
        daysAgo: 400,
        clinic: "Exotic Pet Clinic",
        reason: "Spay",
        notes: "Routine spay, no complications. Recheck incision in 10 days.",
      },
      {
        daysAgo: 30,
        clinic: "Exotic Pet Clinic",
        reason: "Not eating, few droppings",
        notes:
          "Early GI stasis. Sub-Q fluids, critical care feeding, simethicone. Improved by evening.",
      },
    ],
  },
];

async function createPet(ownerId: string, seed: PetSeed) {
  const pet = await db.pet.create({ data: { ...seed.pet, ownerId } });
  await db.weightEntry.createMany({
    data: seed.weights.map(([months, kg]) => ({
      petId: pet.id,
      date: monthsAgo(months),
      weightKg: kg,
    })),
  });
  await db.vaccination.createMany({
    data: seed.vaccinations.map((v) => ({
      petId: pet.id,
      name: v.name,
      givenOn: daysAgo(v.givenDaysAgo),
      dueOn: v.dueInDays === null ? null : addDays(today, v.dueInDays),
      clinic: v.clinic,
    })),
  });
  await db.medication.createMany({
    data: seed.medications.map((m) => ({
      petId: pet.id,
      name: m.name,
      dose: m.dose,
      frequency: m.frequency,
      startOn: daysAgo(m.startDaysAgo),
      endOn: m.lengthDays ? addDays(daysAgo(m.startDaysAgo), m.lengthDays) : null,
      notes: m.notes,
    })),
  });
  for (const visit of seed.visits) {
    await db.vetVisit.create({
      data: {
        petId: pet.id,
        date: daysAgo(visit.daysAgo),
        clinic: visit.clinic,
        reason: visit.reason,
        notes: visit.notes,
      },
    });
  }
  return pet;
}

async function seedAccount(email: string, name: string, password: string, isDemo: boolean) {
  await db.user.deleteMany({ where: { email } });
  const user = await db.user.create({
    data: { email, name, isDemo, passwordHash: await hashPassword(password) },
  });
  for (const seed of demoPets) await createPet(user.id, seed);
  return user;
}

// ---------- Bulk data for load testing ----------

/** Small deterministic PRNG so load-test datasets are reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function seedLoadUsers(count: number) {
  const rand = mulberry32(42);
  const pick = <T>(items: readonly T[]) => items[Math.floor(rand() * items.length)];
  const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const species: Species[] = ["DOG", "DOG", "DOG", "CAT", "CAT", "RABBIT", "BIRD"];
  const names = [
    "Luna",
    "Max",
    "Bella",
    "Charlie",
    "Milo",
    "Daisy",
    "Oliver",
    "Lucy",
    "Cooper",
    "Nala",
    "Loki",
    "Pepper",
  ];
  const vaccines = ["Rabies", "DHPP", "Leptospirosis", "Bordetella", "FVRCP", "FeLV"];
  // Every load-test user shares one password, hashed once.
  const passwordHash = await hashPassword("load-test-password");

  await db.user.deleteMany({ where: { email: { endsWith: "@load.test" } } });
  const batchSize = 100;
  for (let start = 0; start < count; start += batchSize) {
    const users = Array.from({ length: Math.min(batchSize, count - start) }, (_, i) => ({
      id: `load${String(start + i).padStart(8, "0")}user000000`,
      email: `user${start + i}@load.test`,
      name: `Load User ${start + i}`,
      passwordHash,
    }));
    await db.user.createMany({ data: users });

    const pets: Prisma.PetCreateManyInput[] = [];
    const weights: Prisma.WeightEntryCreateManyInput[] = [];
    const vaccinations: Prisma.VaccinationCreateManyInput[] = [];
    const visits: Prisma.VetVisitCreateManyInput[] = [];
    for (const user of users) {
      for (let p = 0; p < int(1, 3); p++) {
        const id = `${user.id.slice(0, 16)}pet${p}`.padEnd(25, "0");
        pets.push({
          id,
          ownerId: user.id,
          name: pick(names),
          species: pick(species),
          birthDate: daysAgo(int(200, 4000)),
        });
        const base = 3 + rand() * 35;
        for (let w = 0; w < int(4, 20); w++) {
          weights.push({
            petId: id,
            date: daysAgo(w * 30),
            weightKg: Math.round(base * (0.9 + rand() * 0.2) * 10) / 10,
          });
        }
        for (let v = 0; v < int(2, 8); v++) {
          const givenOn = daysAgo(int(0, 1500));
          vaccinations.push({
            petId: id,
            name: pick(vaccines),
            givenOn,
            dueOn: addMonths(givenOn, pick([12, 36])),
            clinic: CLINIC,
          });
        }
        for (let v = 0; v < int(1, 6); v++) {
          visits.push({
            petId: id,
            date: daysAgo(int(0, 1500)),
            clinic: CLINIC,
            reason: "Wellness exam",
            notes: "Routine check.",
          });
        }
      }
    }
    await db.pet.createMany({ data: pets });
    await db.weightEntry.createMany({ data: weights });
    await db.vaccination.createMany({ data: vaccinations });
    await db.vetVisit.createMany({ data: visits });
    process.stdout.write(`\r  load users: ${Math.min(start + batchSize, count)}/${count}`);
  }
  process.stdout.write("\n");
}

async function main() {
  const demoEmail = process.env.DEMO_EMAIL ?? "demo@example.com";
  // The demo password is random and never used: visitors enter through the
  // "Try the demo" button, which signs in to the read-only demo account.
  const demo = await seedAccount(
    demoEmail,
    "Demo Owner",
    randomBytes(24).toString("base64url"),
    true,
  );
  await db.shareLink.create({
    data: {
      petId: (await db.pet.findFirstOrThrow({ where: { ownerId: demo.id, name: "Biscuit" } })).id,
      token: randomBytes(32).toString("base64url"),
      label: "Pet sitter (Sam)",
      expiresAt: addDays(new Date(), 30),
    },
  });
  console.log(`Seeded demo account: ${demoEmail} (read-only, use "Try the demo")`);

  // Never create a known-password account outside local development.
  if ((process.env.APP_URL ?? "http://localhost").startsWith("http://localhost")) {
    await seedAccount(DEV_EMAIL, "Local Owner", DEV_PASSWORD, false);
    console.log(`Seeded dev account: ${DEV_EMAIL} (password in prisma/seed.ts)`);
  }

  const loadUsers = Number(process.env.SEED_LOAD_USERS ?? 0);
  if (loadUsers > 0) await seedLoadUsers(loadUsers);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
