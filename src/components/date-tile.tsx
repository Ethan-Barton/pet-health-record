import { formatDate, toDateInput } from "@/lib/dates";

/** A date stamp: month and year in typewriter caps around a serif day. */
export function DateTile({ date }: { date: Date }) {
  const month = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return (
    <time
      dateTime={toDateInput(date)}
      className="border-brand-600/70 text-brand-700 flex w-13 shrink-0 -rotate-2 flex-col items-center rounded-[3px] border-[1.5px] py-1 text-center mix-blend-multiply"
    >
      <span className="sr-only">{formatDate(date)}</span>
      <span aria-hidden="true" className="label-mono leading-none">
        {month}
      </span>
      <span aria-hidden="true" className="font-display text-xl leading-tight font-medium">
        {date.getUTCDate()}
      </span>
      <span aria-hidden="true" className="font-mono text-[10px] leading-none">
        {date.getUTCFullYear()}
      </span>
    </time>
  );
}
