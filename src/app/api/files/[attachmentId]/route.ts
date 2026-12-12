import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/current-user";
import { notFoundResponse, redirectToFile } from "@/lib/file-response";

export async function GET(request: Request, ctx: RouteContext<"/api/files/[attachmentId]">) {
  const { attachmentId } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return notFoundResponse();
  const file = await db.attachment.findFirst({
    where: { id: attachmentId, visit: { pet: { ownerId: user.id } } },
    select: { fileKey: true, fileName: true, contentType: true },
  });
  if (!file) return notFoundResponse();
  return redirectToFile(request, {
    key: file.fileKey,
    fileName: file.fileName,
    contentType: file.contentType,
  });
}
