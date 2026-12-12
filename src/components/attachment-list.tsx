import { formatBytes } from "@/lib/uploads";
import { EmptyState } from "./ui";
import type { ReactNode } from "react";

type Attachment = { id: string; fileName: string; contentType: string; size: number };

export function AttachmentList({
  attachments,
  hrefFor,
  actionFor,
}: {
  attachments: Attachment[];
  hrefFor: (id: string) => string;
  actionFor?: (id: string) => ReactNode;
}) {
  if (!attachments.length) return <EmptyState title="No files attached" />;
  return (
    <ul className="divide-y divide-stone-100 text-sm">
      {attachments.map((a) => (
        <li key={a.id} className="flex items-center justify-between gap-3 py-2">
          <a
            href={hrefFor(a.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-700 min-w-0 truncate font-medium hover:underline"
          >
            {a.contentType === "application/pdf" ? "📄" : "🖼️"} {a.fileName}
          </a>
          <span className="flex shrink-0 items-center gap-2 text-stone-500">
            {formatBytes(a.size)}
            {actionFor?.(a.id)}
          </span>
        </li>
      ))}
    </ul>
  );
}
