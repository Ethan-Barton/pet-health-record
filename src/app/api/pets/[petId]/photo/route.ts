import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/current-user";
import { notFoundResponse, redirectToFile } from "@/lib/file-response";

export async function GET(request: Request, ctx: RouteContext<"/api/pets/[petId]/photo">) {
  const { petId } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return notFoundResponse();
  const pet = await db.pet.findFirst({
    where: { id: petId, ownerId: user.id },
    select: { name: true, photoKey: true },
  });
  if (!pet?.photoKey) return notFoundResponse();
  return redirectToFile(request, {
    key: pet.photoKey,
    fileName: `${pet.name}.jpg`,
    contentType: "image/jpeg",
  });
}
