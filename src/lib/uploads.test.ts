import { describe, expect, it } from "vitest";
import { STORAGE_KEY_PATTERN, validateUpload } from "./uploads";

describe("validateUpload", () => {
  it("accepts PDFs and images as attachments", () => {
    expect(validateUpload("attachment", { contentType: "application/pdf", size: 2048 })).toBeNull();
    expect(validateUpload("attachment", { contentType: "image/heic", size: 2048 })).toBeNull();
  });

  it("rejects other types, empty files and oversized files", () => {
    expect(validateUpload("attachment", { contentType: "text/html", size: 10 })).toMatch(
      /PDF or an image/,
    );
    expect(validateUpload("attachment", { contentType: "application/pdf", size: 0 })).toMatch(
      /empty/,
    );
    expect(
      validateUpload("attachment", { contentType: "application/pdf", size: 11 * 1024 * 1024 }),
    ).toMatch(/10 MB/);
  });

  it("only allows web image formats for pet photos", () => {
    expect(validateUpload("photo", { contentType: "application/pdf", size: 10 })).not.toBeNull();
    expect(validateUpload("photo", { contentType: "image/webp", size: 10 })).toBeNull();
  });
});

describe("STORAGE_KEY_PATTERN", () => {
  it("rejects path traversal", () => {
    expect(
      STORAGE_KEY_PATTERN.test("visits/cmxjmhkrm00085cv7bnnfppz3/gKsUo_tCcEpM5rLjHlYcl_ZglLlSWcFZ"),
    ).toBe(true);
    expect(STORAGE_KEY_PATTERN.test("visits/../../etc/passwd")).toBe(false);
    expect(STORAGE_KEY_PATTERN.test("visits/cmxjmhkrm00085cv7bnnfppz3/../x")).toBe(false);
  });
});
