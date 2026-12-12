"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { confirmUpload, requestUpload } from "@/app/actions/visits";
import { validateUpload, type UploadKind } from "@/lib/uploads";
import { PlusIcon } from "./icons";
import { buttonStyles, cx } from "./ui";

/**
 * Three steps: ask the server for a signed URL, PUT the file straight to
 * storage, then ask the server to confirm and record it.
 */
export function FileUpload({
  kind,
  targetId,
  accept,
  label,
}: {
  kind: UploadKind;
  targetId: string;
  accept: string;
  label: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function upload(file: File) {
    const info = { fileName: file.name, contentType: file.type, size: file.size };
    const problem = validateUpload(kind, info);
    if (problem) return setError(problem);

    setError(null);
    setStatus(`Uploading ${file.name}…`);
    const ticket = await requestUpload(kind, targetId, info);
    if (!ticket.ok) {
      setStatus(null);
      return setError(ticket.error);
    }
    const response = await fetch(ticket.url, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
    });
    if (!response.ok) {
      setStatus(null);
      return setError("Upload failed. Check your connection and try again.");
    }
    const confirmed = await confirmUpload(kind, targetId, ticket.key, info);
    setStatus(null);
    if (confirmed.error) return setError(confirmed.error);
    router.refresh();
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        aria-label={label}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) startTransition(() => upload(file));
        }}
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
        className={cx(buttonStyles.secondary, "w-full border-dashed")}
      >
        {pending ? (
          <span className="border-brand-600 size-4 animate-spin rounded-full border-2 border-t-transparent" />
        ) : (
          <PlusIcon className="size-4" />
        )}
        {pending ? "Uploading…" : label}
      </button>
      {status ? <p className="mt-2 text-sm text-stone-500">{status}</p> : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
