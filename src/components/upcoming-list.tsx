import Link from "next/link";
import type { UpcomingItem } from "@/lib/data";
import { formatDate, formatRelativeDays } from "@/lib/dates";
import { Badge, EmptyState } from "./ui";

export function UpcomingList({
  items,
  showPet = true,
}: {
  items: UpcomingItem[];
  showPet?: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState title="Nothing due in the next 30 days">
        Vaccines and medications coming up will show here.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-stone-100">
      {items.map((item) => (
        <li key={item.key} className="flex items-center justify-between gap-4 py-2.5">
          <div className="min-w-0">
            <Link
              href={`/pets/${item.petId}/${item.kind === "vaccination" ? "vaccinations" : "medications"}`}
              className="hover:text-brand-700 font-medium text-stone-900"
            >
              {showPet ? `${item.petName}: ` : ""}
              {item.name}
            </Link>
            <p className="text-sm text-stone-500">
              {item.kind === "vaccination" ? "Vaccine" : "Next dose"} · {formatDate(item.dueOn)}
            </p>
          </div>
          <Badge tone={item.status === "overdue" ? "red" : "amber"}>
            {item.status === "overdue"
              ? `Overdue ${formatRelativeDays(item.dueOn).replace(" ago", "")}`
              : `Due ${formatRelativeDays(item.dueOn)}`}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
