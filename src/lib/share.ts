export type ShareLinkStatus = "active" | "expired" | "revoked";

export function shareLinkStatus(
  link: { expiresAt: Date; revokedAt: Date | null },
  now: Date = new Date(),
): ShareLinkStatus {
  if (link.revokedAt) return "revoked";
  if (link.expiresAt <= now) return "expired";
  return "active";
}

export const SHARE_EXPIRY_OPTIONS = [
  { days: 1, label: "24 hours" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
] as const;
