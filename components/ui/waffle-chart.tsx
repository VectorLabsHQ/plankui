"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface WaffleChartProps {
  data: { label: string; value: number; color?: string }[];
  /** Total the squares stand for. Defaults to the sum of the values; set it higher to show what is left. */
  total?: number;
  format?: (n: number) => string;
  className?: string;
}

const PALETTE = ["var(--accent)", "var(--chart-4)", "var(--chart-5)", "var(--chart-2)"];

/** Whole squares for each part, always 100 in all: the largest remainders get the squares left after rounding down. */
export function waffleCells(values: number[], total: number) {
  const exact = values.map((v) => (total > 0 ? (v / total) * 100 : 0));
  const cells = exact.map(Math.floor);
  let spare = Math.round(exact.reduce((a, b) => a + b, 0)) - cells.reduce((a, b) => a + b, 0);
  for (const i of exact.map((e, n) => [e - Math.floor(e), n]).sort((a, b) => b[0] - a[0]).map((p) => p[1])) if (spare-- > 0) cells[i]++;
  return cells;
}

/** A hundred squares, one for each percent. Easier to read than a pie when parts are close in size. */
export function WaffleChart({ data, total, format = (n) => n.toLocaleString(), className }: WaffleChartProps) {
  const [hover, setHover] = React.useState<number | null>(null);
  const whole = total ?? data.reduce((n, d) => n + d.value, 0);
  const cells = waffleCells(data.map((d) => d.value), whole);
  const owner = cells.flatMap((n, i) => Array<number>(n).fill(i));
  const colour = (i: number) => data[i].color ?? PALETTE[i % PALETTE.length];
  return (
    <div className={cn("grid items-center gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr))]", className)}>
      <div role="img" aria-label={data.map((d, i) => `${d.label} ${cells[i]}%`).join(", ")} className="grid w-full max-w-56 grid-cols-10 gap-1" onPointerLeave={() => setHover(null)}>
        {Array.from({ length: 100 }, (_, n) => {
          const i = owner[n];
          return <span key={n} onPointerEnter={() => setHover(i ?? null)} className="aspect-square rounded-[calc(3px*var(--radius-factor))] transition-opacity duration-[var(--dur-short)]" style={{ background: i === undefined ? "var(--paper-3)" : colour(i), opacity: hover !== null && hover !== i ? 0.25 : 1 }} />;
        })}
      </div>
      <ul className="grid gap-3 text-sm">
        {data.map((d, i) => (
          <li key={d.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} className="flex items-center gap-3">
            <span aria-hidden className="size-3 shrink-0 rounded-[calc(3px*var(--radius-factor))]" style={{ background: colour(i) }} />
            <span className="min-w-0 flex-1 truncate text-ink-2">{d.label}</span>
            <span className="tabular-nums text-muted">{format(d.value)}</span>
            <span className="w-10 text-right font-medium tabular-nums">{cells[i]}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
