import { formatDate } from "@/lib/dates";

type Point = { date: Date; weightKg: number };

/**
 * Small server-rendered SVG line chart. No chart library: the shape is simple,
 * and it renders on the share page and in print without JavaScript.
 */
export function WeightChart({ entries, height = 220 }: { entries: Point[]; height?: number }) {
  const points = [...entries].sort((a, b) => a.date.getTime() - b.date.getTime());
  if (points.length < 2) {
    return <p className="text-sm text-stone-500">Add at least two weights to see a trend.</p>;
  }

  const width = 640;
  const pad = { top: 16, right: 16, bottom: 28, left: 44 };
  const xs = points.map((p) => p.date.getTime());
  const ys = points.map((p) => p.weightKg);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const spread = Math.max(...ys) - Math.min(...ys);
  const margin = Math.max(spread * 0.15, Math.max(...ys) * 0.02, 0.1);
  const [minY, maxY] = [Math.min(...ys) - margin, Math.max(...ys) + margin];

  const x = (t: number) =>
    pad.left + ((t - minX) / (maxX - minX || 1)) * (width - pad.left - pad.right);
  const y = (v: number) =>
    pad.top + (1 - (v - minY) / (maxY - minY)) * (height - pad.top - pad.bottom);

  const line = points
    .map((p, i) => `${i ? "L" : "M"}${x(p.date.getTime()).toFixed(1)},${y(p.weightKg).toFixed(1)}`)
    .join(" ");
  const area = `${line} L${x(maxX).toFixed(1)},${height - pad.bottom} L${x(minX).toFixed(1)},${height - pad.bottom} Z`;
  const ticks = [minY + (maxY - minY) * 0.1, (minY + maxY) / 2, maxY - (maxY - minY) * 0.1];
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Weight from ${first.weightKg} kg on ${formatDate(first.date)} to ${last.weightKg} kg on ${formatDate(last.date)}`}
      >
        <defs>
          <linearGradient id="weight-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--color-stone-300)"
              strokeDasharray="3 4"
            />
            <text
              x={pad.left - 8}
              y={y(tick)}
              dy="0.32em"
              textAnchor="end"
              className="fill-stone-500 font-mono text-[10px]"
            >
              {tick.toFixed(tick < 10 ? 1 : 0)}
            </text>
          </g>
        ))}
        <text x={pad.left} y={height - 8} className="fill-stone-500 font-mono text-[10px]">
          {formatDate(first.date)}
        </text>
        <text
          x={width - pad.right}
          y={height - 8}
          textAnchor="end"
          className="fill-stone-500 font-mono text-[10px]"
        >
          {formatDate(last.date)}
        </text>
        <path d={area} fill="url(#weight-fill)" />
        <path
          d={line}
          fill="none"
          stroke="var(--color-brand-600)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {points.map((p) => (
          <circle
            key={p.date.getTime() + p.weightKg}
            cx={x(p.date.getTime())}
            cy={y(p.weightKg)}
            r="3.5"
            fill="var(--color-sheet)"
            stroke="var(--color-brand-600)"
            strokeWidth="2"
          >
            <title>{`${formatDate(p.date)}: ${p.weightKg} kg`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="sr-only">Weight in kilograms over time</figcaption>
    </figure>
  );
}
