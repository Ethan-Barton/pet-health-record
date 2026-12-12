import { Skeleton } from "@/components/ui";

/** Shown under the pet header while a tab's data loads, so tab switches respond instantly. */
export default function PetSectionLoading() {
  return (
    <div className="grid gap-6 lg:grid-cols-2" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-48" />
      <Skeleton className="h-48" />
    </div>
  );
}
