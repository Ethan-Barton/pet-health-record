/** Upload rules shared by the browser (early feedback) and the server (enforcement). */

export const ATTACHMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
] as const;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export type UploadKind = "attachment" | "photo";

export function uploadRules(kind: UploadKind) {
  return kind === "photo"
    ? { types: PHOTO_TYPES as readonly string[], maxBytes: MAX_PHOTO_BYTES }
    : { types: ATTACHMENT_TYPES as readonly string[], maxBytes: MAX_ATTACHMENT_BYTES };
}

export function validateUpload(
  kind: UploadKind,
  file: { contentType: string; size: number },
): string | null {
  const rules = uploadRules(kind);
  if (!rules.types.includes(file.contentType)) {
    return kind === "photo" ? "Use a JPEG, PNG or WebP image" : "Use a PDF or an image file";
  }
  if (!Number.isInteger(file.size) || file.size <= 0) return "The file is empty";
  if (file.size > rules.maxBytes) {
    return `Files must be ${Math.round(rules.maxBytes / 1024 / 1024)} MB or smaller`;
  }
  return null;
}

/** Storage keys are generated server-side; this guards every path built from one. */
export const STORAGE_KEY_PATTERN = /^(visits|pets)\/[a-z0-9]{20,32}\/[A-Za-z0-9_-]{16,64}$/;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
