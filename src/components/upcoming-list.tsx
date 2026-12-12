import Link from "next/link";
import type { UpcomingItem } from "@/lib/data";
import { formatDate, formatRelativeDays } from "@/lib/dates";
import { CheckIcon, PillIcon, SyringeIcon } from "./icons";
import { Badge, EmptyState, cx } from "./ui";

/** A ledger of what's due: one ruled line per item, with its stamp on the right. */
export function UpcomingList({
  items,
  showPet = true,
}: {
  items: UpcomingItem[];
  showPet?: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState title="Nothing due in the next 30 days" icon={<CheckIcon className="size-5" />}>
        Vaccines and medications coming up will show here.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-dashed divide-stone-300">
      {items.map((item) => {
        const overdue = item.status === "overdue";
        const KindIcon = item.kind === "vaccination" ? SyringeIcon : PillIcon;
        return (
          <li key={item.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <KindIcon
              className={cx("size-4 shrink-0", overdue ? "text-red-600" : "text-stone-400")}
            />
            <div className="min-w-0 flex-1">
              <Link
                href={`/pets/${item.petId}/${item.kind === "vaccination" ? "vaccinations" : "medications"}`}
                className="hover:text-brand-700 line-clamp-2 text-sm font-medium text-stone-900 hover:underline hover:underline-offset-2"
              >
                {showPet ? `${item.petName}: ` : ""}
                {item.name}
              </Link>
              <p className="font-mono text-xs text-stone-500">
                {item.kind === "vaccination" ? "Vaccine" : "Next dose"} · {formatDate(item.dueOn)}
              </p>
            </div>
            <Badge tone={overdue ? "red" : "amber"}>
              {overdue
                ? `Overdue ${formatRelativeDays(item.dueOn).replace(" ago", "")}`
                : `Due ${formatRelativeDays(item.dueOn)}`}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
