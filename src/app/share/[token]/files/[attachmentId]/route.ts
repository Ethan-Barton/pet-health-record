import { db } from "@/lib/db";
import { notFoundResponse, redirectToFile } from "@/lib/file-response";
import { getActiveShare } from "@/lib/share-access";

export async function GET(
  request: Request,
  ctx: RouteContext<"/share/[token]/files/[attachmentId]">,
) {
  const { token, attachmentId } = await ctx.params;
  const share = await getActiveShare(token);
  if (!share) return notFoundResponse();
  const file = await db.attachment.findFirst({
    where: { id: attachmentId, visit: { petId: share.petId } },
    select: { fileKey: true, fileName: true, contentType: true },
  });
  if (!file) return notFoundResponse();
  return redirectToFile(request, {
    key: file.fileKey,
    fileName: file.fileName,
    contentType: file.contentType,
  });
}
