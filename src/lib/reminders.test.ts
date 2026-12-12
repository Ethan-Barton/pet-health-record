import { describe, expect, it } from "vitest";
import { parseDateOnly, toDateInput } from "./dates";
import {
  dueStatus,
  isRemindableFrequency,
  latestVaccinations,
  nextDoseOnOrAfter,
} from "./reminders";

const d = (s: string) => parseDateOnly(s)!;
const next = (
  startOn: string,
  frequency: Parameters<typeof nextDoseOnOrAfter>[0]["frequency"],
  from: string,
  endOn?: string,
) => {
  const result = nextDoseOnOrAfter(
    { startOn: d(startOn), endOn: endOn ? d(endOn) : null, frequency },
    d(from),
  );
  return result ? toDateInput(result) : null;
};

describe("nextDoseOnOrAfter", () => {
  it("returns the start date before the course begins", () => {
    expect(next("2026-12-20", "MONTHLY", "2026-12-11")).toBe("2026-12-20");
  });

  it("returns today when a dose falls today", () => {
    expect(next("2026-01-15", "MONTHLY", "2026-12-15")).toBe("2026-12-15");
  });

  it("steps monthly from the start date without drifting", () => {
    // Jan 31 → Feb 28 → Mar 31: each dose is computed from the start, not the previous dose.
    expect(next("2026-01-31", "MONTHLY", "2026-02-01")).toBe("2026-02-28");
    expect(next("2026-01-31", "MONTHLY", "2026-03-01")).toBe("2026-03-31");
  });

  it("handles fixed-day intervals", () => {
    expect(next("2026-12-01", "EVERY_2_WEEKS", "2026-12-16")).toBe("2026-12-29");
  });

  it("handles long-running courses efficiently", () => {
    expect(next("2010-06-10", "MONTHLY", "2026-12-11")).toBe("2027-01-10");
    expect(next("2020-03-01", "YEARLY", "2026-12-11")).toBe("2027-03-01");
  });

  it("returns null after the course ends", () => {
    expect(next("2026-01-10", "MONTHLY", "2026-12-11", "2026-12-01")).toBeNull();
  });

  it("returns null for frequencies without reminders", () => {
    expect(next("2026-01-01", "DAILY", "2026-12-11")).toBeNull();
    expect(next("2026-01-01", "AS_NEEDED", "2026-12-11")).toBeNull();
    expect(next("2026-01-01", "WEEKLY", "2026-12-11")).toBeNull();
  });
});

describe("isRemindableFrequency", () => {
  it("only reminds for doses two weeks apart or more", () => {
    expect(isRemindableFrequency("MONTHLY")).toBe(true);
    expect(isRemindableFrequency("EVERY_2_WEEKS")).toBe(true);
    expect(isRemindableFrequency("TWICE_DAILY")).toBe(false);
  });
});

describe("latestVaccinations", () => {
  it("keeps the most recent dose per vaccine, ignoring case and spacing", () => {
    const result = latestVaccinations([
      { id: "a", name: "Rabies", givenOn: d("2023-01-01"), dueOn: d("2024-01-01") },
      { id: "b", name: " rabies ", givenOn: d("2024-01-02"), dueOn: d("2027-01-02") },
      { id: "c", name: "DHPP", givenOn: d("2025-05-05"), dueOn: null },
    ]);
    expect(result.map((v) => v.id).sort()).toEqual(["b", "c"]);
  });
});

describe("dueStatus", () => {
  const today = d("2026-12-11");
  it.each([
    [null, "none"],
    ["2026-12-10", "overdue"],
    ["2026-12-11", "due-soon"],
    ["2027-01-10", "due-soon"],
    ["2027-01-11", "current"],
  ] as const)("%s is %s", (due, expected) => {
    expect(dueStatus(due ? d(due) : null, today)).toBe(expected);
  });
});
