import { describe, expect, it } from "vitest";
import { shareLinkStatus } from "./share";

describe("shareLinkStatus", () => {
  const now = new Date("2026-12-11T12:00:00Z");
  it("is active before expiry", () => {
    expect(
      shareLinkStatus({ expiresAt: new Date("2026-12-12T00:00:00Z"), revokedAt: null }, now),
    ).toBe("active");
  });
  it("is expired at the expiry instant", () => {
    expect(shareLinkStatus({ expiresAt: now, revokedAt: null }, now)).toBe("expired");
  });
  it("reports revoked even if not yet expired", () => {
    expect(
      shareLinkStatus(
        {
          expiresAt: new Date("2027-01-01T00:00:00Z"),
          revokedAt: new Date("2026-12-10T00:00:00Z"),
        },
        now,
      ),
    ).toBe("revoked");
  });
});
