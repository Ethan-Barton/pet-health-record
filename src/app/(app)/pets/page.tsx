import type { Metadata } from "next";
import Link from "next/link";
import { PetAvatar, petPhotoUrl } from "@/components/pet-avatar";
import { UpcomingList } from "@/components/upcoming-list";
import { ButtonLink, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { getUpcoming, listPets } from "@/lib/data";
import { formatAge } from "@/lib/dates";
import { SPECIES_LABELS, formatWeight } from "@/lib/labels";

export const metadata: Metadata = { title: "Your pets" };

export default async function PetsPage() {
  const [pets, upcoming] = await Promise.all([listPets(), getUpcoming()]);

  return (
    <>
      <PageHeader
        title="Your pets"
        description={pets.length ? `${pets.length} pet${pets.length === 1 ? "" : "s"}` : undefined}
        action={<ButtonLink href="/pets/new">Add a pet</ButtonLink>}
      />

      {pets.length === 0 ? (
        <Card>
          <EmptyState title="No pets yet">
            <Link href="/pets/new" className="text-brand-700 font-medium hover:underline">
              Add your first pet
            </Link>{" "}
            to start their health record.
          </EmptyState>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <ul className="grid content-start gap-4 sm:grid-cols-2">
            {pets.map((pet) => {
              const latest = pet.weights[0];
              return (
                <li key={pet.id}>
                  <Link
                    href={`/pets/${pet.id}`}
                    className="hover:border-brand-200 flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:shadow"
                  >
                    <PetAvatar name={pet.name} species={pet.species} src={petPhotoUrl(pet)} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-stone-900">{pet.name}</p>
                      <p className="truncate text-sm text-stone-500">
                        {[
                          pet.breed ?? SPECIES_LABELS[pet.species],
                          pet.birthDate ? formatAge(pet.birthDate) : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {latest ? (
                        <p className="text-sm text-stone-500">{formatWeight(latest.weightKg)}</p>
                      ) : null}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Card className="self-start">
            <CardHeader title="Coming up" description="Next 30 days and anything overdue" />
            <UpcomingList items={upcoming} />
          </Card>
        </div>
      )}
    </>
  );
}
