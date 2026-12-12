import { formatBytes } from "@/lib/uploads";
import { ClipboardIcon, PaperclipIcon } from "./icons";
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
  if (!attachments.length)
    return <EmptyState title="No files attached" icon={<PaperclipIcon className="size-5" />} />;
  return (
    <ul className="space-y-2 text-sm">
      {attachments.map((a) => (
        <li
          key={a.id}
          className="bg-sheet flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ring-stone-200"
        >
          <span
            className={
              a.contentType === "application/pdf"
                ? "grid size-8 shrink-0 place-items-center rounded-lg bg-red-50 text-[10px] font-bold text-red-600"
                : "grid size-8 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600"
            }
          >
            {a.contentType === "application/pdf" ? "PDF" : <ClipboardIcon className="size-4" />}
          </span>
          <a
            href={hrefFor(a.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-700 min-w-0 flex-1 truncate font-medium text-stone-900 hover:underline"
          >
            {a.fileName}
          </a>
          <span className="flex shrink-0 items-center gap-2 text-xs text-stone-500">
            {formatBytes(a.size)}
            {actionFor?.(a.id)}
          </span>
        </li>
      ))}
    </ul>
  );
}
