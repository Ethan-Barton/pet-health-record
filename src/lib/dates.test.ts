import { describe, expect, it } from "vitest";
import {
  addMonths,
  daysBetween,
  formatAge,
  formatRelativeDays,
  parseDateOnly,
  todayUtc,
  toDateInput,
} from "./dates";

const d = (s: string) => parseDateOnly(s)!;

describe("parseDateOnly", () => {
  it("parses ISO dates as UTC midnight", () => {
    expect(d("2026-03-09").toISOString()).toBe("2026-03-09T00:00:00.000Z");
  });

  it.each(["2026-02-30", "2026-13-01", "03/09/2026", "", "2026-3-9"])("rejects %j", (value) => {
    expect(parseDateOnly(value)).toBeNull();
  });

  it("round-trips through toDateInput", () => {
    expect(toDateInput(d("2024-02-29"))).toBe("2024-02-29");
  });
});

describe("addMonths", () => {
  it("clamps to the end of shorter months", () => {
    expect(toDateInput(addMonths(d("2026-01-31"), 1))).toBe("2026-02-28");
    expect(toDateInput(addMonths(d("2024-01-31"), 1))).toBe("2024-02-29");
  });

  it("crosses year boundaries", () => {
    expect(toDateInput(addMonths(d("2026-11-15"), 3))).toBe("2027-02-15");
    expect(toDateInput(addMonths(d("2026-03-15"), -4))).toBe("2025-11-15");
  });
});

describe("daysBetween", () => {
  it("ignores the time of day", () => {
    expect(daysBetween(new Date("2026-05-01T23:59:00Z"), new Date("2026-05-02T00:01:00Z"))).toBe(1);
  });
});

describe("todayUtc", () => {
  it("truncates to UTC midnight", () => {
    expect(todayUtc(new Date("2026-07-04T18:30:00Z")).toISOString()).toBe(
      "2026-07-04T00:00:00.000Z",
    );
  });
});

describe("formatAge", () => {
  const now = d("2026-12-11");
  it.each([
    ["2026-12-06", "5 days"],
    ["2026-10-01", "10 weeks"],
    ["2025-12-12", "11 months"],
    ["2024-12-12", "23 months"],
    ["2024-12-11", "2 years"],
    ["2021-06-01", "5 years"],
  ])("born %s is %s", (birth, expected) => {
    expect(formatAge(d(birth), now)).toBe(expected);
  });
});

describe("formatRelativeDays", () => {
  const now = d("2026-12-11");
  it.each([
    ["2026-12-11", "today"],
    ["2026-12-12", "tomorrow"],
    ["2026-12-10", "yesterday"],
    ["2026-12-16", "in 5 days"],
    ["2026-12-01", "10 days ago"],
  ])("%s is %s", (date, expected) => {
    expect(formatRelativeDays(d(date), now)).toBe(expected);
  });
});
