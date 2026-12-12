import { describe, expect, it } from "vitest";
import { scrubUrl } from "./sentry-options";

describe("scrubUrl", () => {
  it("removes share and reset tokens from URLs", () => {
    expect(
      scrubUrl("https://app.test/share/U5bmME9zoZdHPGf7o5FE2UsUWNT4OJa4xqBOEfyjTn4/files/abc"),
    ).toBe("https://app.test/share/[token]/files/abc");
    expect(scrubUrl("/reset-password/abc_DEF-123")).toBe("/reset-password/[token]");
    expect(scrubUrl("/pets/cmx123/weight")).toBe("/pets/cmx123/weight");
  });
});
