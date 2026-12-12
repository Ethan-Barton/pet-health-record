import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteAttachment, deleteVisit, updateVisit } from "@/app/actions/visits";
import { AttachmentList } from "@/components/attachment-list";
import { FileUpload } from "@/components/file-upload";
import { ActionButton, ActionForm } from "@/components/form";
import { VisitFields } from "@/components/visit-fields";
import { Card, CardHeader } from "@/components/ui";
import { db } from "@/lib/db";
import { getOwnedPet } from "@/lib/data";
import { formatDate } from "@/lib/dates";
import { ATTACHMENT_TYPES } from "@/lib/uploads";

export const metadata: Metadata = { title: "Vet visit" };

export default async function VisitPage({ params }: PageProps<"/pets/[petId]/visits/[visitId]">) {
  const { petId, visitId } = await params;
  const pet = await getOwnedPet(petId);
  const visit = await db.vetVisit.findFirst({
    where: { id: visitId, petId: pet.id },
    include: { attachments: { orderBy: { createdAt: "asc" } } },
  });
  if (!visit) notFound();

  return (
    <div className="space-y-6">
      <Link href={`/pets/${pet.id}/visits`} className="text-sm text-stone-500 hover:text-stone-800">
        ← All visits
      </Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Card>
          <CardHeader
            title={visit.reason}
            description={`${visit.clinic} · ${formatDate(visit.date)}`}
          />
          <ActionForm action={updateVisit.bind(null, pet.id, visit.id)} submitLabel="Save changes">
            <VisitFields visit={visit} />
          </ActionForm>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Files"
              description="Discharge notes, lab results, X-rays. PDF or image, up to 10 MB."
            />
            <AttachmentList
              attachments={visit.attachments}
              hrefFor={(id) => `/api/files/${id}`}
              actionFor={(id) => (
                <ActionButton action={deleteAttachment.bind(null, id)} confirm="Delete this file?">
                  Delete
                </ActionButton>
              )}
            />
            <div className="mt-4">
              <FileUpload
                kind="attachment"
                targetId={visit.id}
                accept={ATTACHMENT_TYPES.join(",")}
                label="Attach a file"
              />
            </div>
          </Card>
          <Card>
            <ActionButton
              action={deleteVisit.bind(null, pet.id, visit.id)}
              confirm="Delete this visit and its files?"
              variant="secondary"
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              Delete visit
            </ActionButton>
          </Card>
        </div>
      </div>
    </div>
  );
}
