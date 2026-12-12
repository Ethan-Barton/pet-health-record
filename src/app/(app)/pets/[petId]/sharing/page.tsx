import type { Metadata } from "next";
import { createShareLink, revokeShareLink } from "@/app/actions/sharing";
import { CopyButton } from "@/components/copy-button";
import { ActionButton, ActionForm, SelectField, TextField } from "@/components/form";
import { LinkIcon } from "@/components/icons";
import { Badge, Card, CardHeader, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";
import { formatDate } from "@/lib/dates";
import { appUrl } from "@/lib/email";
import { SHARE_EXPIRY_OPTIONS, shareLinkStatus } from "@/lib/share";

export const metadata: Metadata = { title: "Sharing" };

export default async function SharingPage({ params }: PageProps<"/pets/[petId]/sharing">) {
  const { petId } = await params;
  const pet = await getOwnedPet(petId);
  const links = await db.shareLink.findMany({ where: { petId }, orderBy: { createdAt: "desc" } });
  const now = new Date();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <Card>
        <CardHeader
          title="Share links"
          icon={<LinkIcon className="size-[18px]" />}
          description={`Anyone with an active link can view ${pet.name}'s record, read-only. They can't see your other pets or your account.`}
        />
        {links.length ? (
          <ul className="divide-y divide-stone-100">
            {links.map((link) => {
              const status = shareLinkStatus(link, now);
              const url = appUrl(`/share/${link.token}`);
              return (
                <li key={link.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-stone-900">{link.label ?? "Untitled link"}</p>
                      <p className="text-sm text-stone-500">
                        {status === "active" && `Expires ${formatDate(link.expiresAt)}`}
                        {status === "expired" && `Expired ${formatDate(link.expiresAt)}`}
                        {status === "revoked" && `Revoked ${formatDate(link.revokedAt)}`}
                        {` · viewed ${link.viewCount} time${link.viewCount === 1 ? "" : "s"}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {status === "active" ? (
                        <>
                          <CopyButton value={url} />
                          <ActionButton
                            action={revokeShareLink.bind(null, pet.id, link.id)}
                            confirm="Revoke this link? Anyone using it loses access immediately."
                          >
                            Revoke
                          </ActionButton>
                        </>
                      ) : (
                        <Badge tone={status === "revoked" ? "red" : "neutral"}>
                          {status === "revoked" ? "Revoked" : "Expired"}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {status === "active" ? (
                    <input
                      readOnly
                      value={url}
                      aria-label={`Share link for ${link.label ?? "untitled link"}`}
                      className="focus:ring-brand-500/15 mt-3 w-full truncate rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 font-mono text-xs text-stone-600 focus:ring-4 focus:outline-none"
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState title="No share links yet" icon={<LinkIcon className="size-5" />}>
            Create one for a vet, groomer or pet sitter.
          </EmptyState>
        )}
      </Card>
      <Card className="self-start">
        <CardHeader title="Create a link" />
        <ActionForm
          action={createShareLink.bind(null, pet.id)}
          submitLabel="Create link"
          resetOnSuccess
        >
          <TextField
            name="label"
            label="Who is it for?"
            placeholder="e.g. Dr. Patel, pet sitter"
            hint="Only you see this."
          />
          <SelectField
            name="days"
            label="Expires after"
            defaultValue="7"
            options={SHARE_EXPIRY_OPTIONS.map((o) => ({ value: String(o.days), label: o.label }))}
          />
        </ActionForm>
      </Card>
    </div>
  );
}
