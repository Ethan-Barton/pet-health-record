import type { Metadata } from "next";
import { createPet } from "@/app/actions/pets";
import { PetForm } from "@/components/pet-form";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Add a pet" };

export default function NewPetPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Add a pet"
        description="You can add vaccines, medications and visits next."
      />
      <Card>
        <PetForm action={createPet} submitLabel="Add pet" />
      </Card>
    </div>
  );
}
