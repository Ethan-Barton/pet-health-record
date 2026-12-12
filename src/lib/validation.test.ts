import { describe, expect, it } from "vitest";
import {
  medicationSchema,
  petSchema,
  signUpSchema,
  vaccinationSchema,
  weightSchema,
} from "./validation";

describe("petSchema", () => {
  it("accepts a minimal pet and normalizes optional fields to null", () => {
    const pet = petSchema.parse({ name: " Biscuit ", species: "DOG" });
    expect(pet).toMatchObject({
      name: "Biscuit",
      species: "DOG",
      breed: null,
      birthDate: null,
      sex: "UNKNOWN",
      neutered: false,
      microchip: null,
    });
  });

  it("strips spaces from microchip numbers and validates length", () => {
    expect(
      petSchema.parse({ name: "A", species: "CAT", microchip: "985 112 004 567 321" }).microchip,
    ).toBe("985112004567321");
    expect(petSchema.safeParse({ name: "A", species: "CAT", microchip: "123" }).success).toBe(
      false,
    );
  });

  it("rejects future birth dates and unknown species", () => {
    expect(
      petSchema.safeParse({ name: "A", species: "DOG", birthDate: "2999-01-01" }).success,
    ).toBe(false);
    expect(petSchema.safeParse({ name: "A", species: "DRAGON" }).success).toBe(false);
  });

  it("reads checkbox values", () => {
    expect(petSchema.parse({ name: "A", species: "DOG", neutered: "on" }).neutered).toBe(true);
  });
});

describe("weightSchema", () => {
  it("converts pounds to kilograms", () => {
    expect(weightSchema.parse({ date: "2026-01-01", weight: "22", unit: "lb" }).weightKg).toBe(
      9.98,
    );
  });

  it("rejects zero and negative weights", () => {
    expect(weightSchema.safeParse({ date: "2026-01-01", weight: "0" }).success).toBe(false);
    expect(weightSchema.safeParse({ date: "2026-01-01", weight: "-3" }).success).toBe(false);
  });
});

describe("vaccinationSchema", () => {
  it("requires the due date to be after the date given", () => {
    const result = vaccinationSchema.safeParse({
      name: "Rabies",
      givenOn: "2026-05-01",
      dueOn: "2026-04-01",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["dueOn"]);
  });

  it("allows a vaccine with no next due date", () => {
    expect(
      vaccinationSchema.parse({ name: "Lyme", givenOn: "2026-05-01", dueOn: "" }).dueOn,
    ).toBeNull();
  });
});

describe("medicationSchema", () => {
  it("rejects an end date before the start date", () => {
    const result = medicationSchema.safeParse({
      name: "Carprofen",
      dose: "75 mg",
      frequency: "TWICE_DAILY",
      startOn: "2026-05-10",
      endOn: "2026-05-01",
    });
    expect(result.success).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("lowercases emails and enforces password length", () => {
    expect(
      signUpSchema.parse({ name: "Sam", email: " Sam@Example.COM ", password: "long-enough-pw" })
        .email,
    ).toBe("sam@example.com");
    expect(
      signUpSchema.safeParse({ name: "Sam", email: "sam@example.com", password: "short" }).success,
    ).toBe(false);
  });
});
