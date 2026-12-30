import * as React from "react";
import { cn } from "@/lib/cn";
import { niceMax } from "./bar-chart";

export interface BulletDatum {
  label: string;
  value: number;
  target: number;
  /** Where poor ends, where fair ends. The rest is good. */
  bands?: readonly number[];
  /** End of the scale. A round number above everything by default. */
  max?: number;
  /** Less is better, such as costs. */
  invert?: boolean;
  format?: (n: number) => string;
}

export interface BulletChartProps {
  data: BulletDatum[];
  /** What the mark across the bar is called. */
  targetName?: string;
  format?: (n: number) => string;
  className?: string;
}

const shade = ["bg-ink/20", "bg-ink/12", "bg-ink/6"];

/** One line for each number: how far it is, the target as a mark, and what counts as poor, fair and good behind it. */
export function BulletChart({ data, targetName = "Target", format = (n) => n.toLocaleString(), className }: BulletChartProps) {
  return (
    <ul className={cn("grid w-full gap-6", className)}>
      {data.map((d) => {
        const show = d.format ?? format;
        const max = d.max ?? niceMax(Math.max(d.value, d.target, ...(d.bands ?? []), 1));
        const at = (n: number) => `${Math.min(100, Math.max(0, (n / max) * 100))}%`;
        const met = d.invert ? d.value <= d.target : d.value >= d.target;
        const edges = [...(d.bands ?? []), max];
        return (
          <li key={d.label} className="grid gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
              <span className="font-medium text-ink">{d.label}</span>
              <span className="tabular-nums text-muted"><b className="font-semibold text-ink">{show(d.value)}</b> of {show(d.target)}</span>
            </div>
            <div
              role="meter"
              aria-label={d.label}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuenow={Math.min(max, Math.max(0, d.value))}
              aria-valuetext={`${show(d.value)}, ${targetName.toLowerCase()} ${show(d.target)}, ${met ? "met" : "not met"}`}
              className="relative h-6 overflow-hidden rounded-sm"
            >
              {edges.map((e, i) => (
                <span key={i} className={cn("absolute inset-y-0", shade[Math.min(2, i)])} style={{ insetInlineStart: at(edges[i - 1] ?? 0), width: `calc(${at(e)} - ${at(edges[i - 1] ?? 0)})` }} />
              ))}
              <span className="absolute inset-y-2 start-0 rounded-e-sm bg-accent transition-[width] duration-[var(--dur-spring)]" style={{ width: at(d.value) }} />
              <span className="absolute inset-y-1 w-1 -translate-x-1/2 rounded-full bg-ink rtl:translate-x-1/2" style={{ insetInlineStart: at(d.target) }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
