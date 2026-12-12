import { db } from "@/lib/db";
import { notFoundResponse, redirectToFile } from "@/lib/file-response";
import { getActiveShare } from "@/lib/share-access";

export async function GET(request: Request, ctx: RouteContext<"/share/[token]/photo">) {
  const { token } = await ctx.params;
  const share = await getActiveShare(token);
  if (!share) return notFoundResponse();
  const pet = await db.pet.findUnique({
    where: { id: share.petId },
    select: { name: true, photoKey: true },
  });
  if (!pet?.photoKey) return notFoundResponse();
  return redirectToFile(request, {
    key: pet.photoKey,
    fileName: `${pet.name}.jpg`,
    contentType: "image/jpeg",
  });
}
