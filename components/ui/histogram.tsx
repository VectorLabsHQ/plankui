"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { ChartMarks, blendFrom, niceMax, type ChartMark } from "./bar-chart";

export interface HistogramBin {
  from: number;
  to: number;
  count: number;
}

/** Sorts values into groups of the same width, with round numbers at the edges. */
export function histogramBins(values: number[], bins = 10): HistogramBin[] {
  const clean = values.filter(Number.isFinite);
  if (!clean.length) return [];
  const low = clean.reduce((a, b) => Math.min(a, b));
  const high = clean.reduce((a, b) => Math.max(a, b));
  const width = low === high ? 1 : niceMax((high - low) / Math.max(1, bins));
  const first = Math.floor(low / width);
  // The highest value belongs to the last group, so a value on its upper edge opens no new one.
  const count = Math.max(1, Math.ceil(high / width - 1e-9) - first);
  const out = Array.from({ length: count }, (_, i) => ({ from: Number(((first + i) * width).toPrecision(12)), to: Number(((first + i + 1) * width).toPrecision(12)), count: 0 }));
  for (const v of clean) out[Math.min(count - 1, Math.max(0, Math.floor(v / width + 1e-9) - first))].count++;
  return out;
}

export interface HistogramProps {
  /** Every value. The chart counts them for you. */
  values: number[];
  /** About how many bars. The chart picks a round width near it. */
  bins?: number;
  height?: number;
  /** Format the values under the bars. */
  format?: (n: number) => string;
  /** What is counted, such as "orders". */
  unit?: string;
  /** Lines and bands on the count axis. */
  marks?: ChartMark[];
  /** A line at the middle value. */
  median?: boolean;
  color?: string;
  className?: string;
  "aria-label"?: string;
}

/** Shows how values spread: how many fall into each range. Give it the raw numbers. */
export function Histogram({ values, bins = 10, height = 200, format = (n) => n.toLocaleString(), unit = "values", marks = [], median, color = "var(--accent)", className, ...rest }: HistogramProps) {
  const groups = React.useMemo(() => histogramBins(values, bins), [values, bins]);
  const middle = React.useMemo(() => {
    const s = values.filter(Number.isFinite).sort((a, b) => a - b);
    return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0;
  }, [values]);
  const [hover, setHover] = React.useState<number | null>(null);
  if (!groups.length) return <p className={cn("text-sm text-muted", className)}>No values to count yet.</p>;
  const top = Math.max(4, niceMax(Math.max(...groups.map((g) => g.count), ...marks.map((m) => Math.max(m.value, m.to ?? 0)))));
  const [min, max] = [groups[0].from, groups.at(-1)!.to];
  const every = Math.ceil(groups.length / 6);
  return (
    <div className={cn("grid w-full grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2", className)} role="group" aria-label={rest["aria-label"] ?? "Histogram"}>
      <div aria-hidden className="relative text-end text-xs tabular-nums text-muted" style={{ height }}>
        <span className="invisible">{top.toLocaleString()}</span>
        {[1, 0.5, 0].map((t) => <span key={t} className="absolute end-0 -translate-y-1/2" style={{ top: `${(1 - t) * 100}%` }}>{(top * t).toLocaleString()}</span>)}
      </div>
      <div className="relative" style={{ height }}>
        {[1, 0.5, 0].map((t) => <span key={t} aria-hidden className="absolute inset-x-0 border-t border-dashed border-rule" style={{ top: `${(1 - t) * 100}%` }} />)}
        <div dir="ltr" className="absolute inset-0 flex items-end gap-px" onMouseLeave={() => setHover(null)}>
          {groups.map((g, i) => (
            <button
              key={g.from}
              type="button"
              aria-label={`${format(g.from)} to ${format(g.to)}: ${g.count.toLocaleString()} ${unit}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative h-full min-w-0 flex-1 rounded-sm focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span
                className={cn("vx-bar absolute inset-x-0 bottom-0 rounded-t-[calc(4px*var(--radius-factor))] transition-opacity duration-[var(--dur-micro)]", hover !== null && hover !== i && "opacity-40")}
                style={{ height: `${(g.count / top) * 100}%`, animationDelay: `${i * 20}ms`, backgroundImage: `linear-gradient(to top, ${blendFrom(color)}, ${color})` /* taste-skill-ignore: the chart style blend (solid in Flat and Brutal) */ }}
              />
              {hover === i && (
                <span className={cn("vx-fade-up pointer-events-none absolute z-20 whitespace-nowrap rounded-input bg-graphite px-2 py-1 text-xs font-medium tabular-nums text-graphite-ink shadow-pop", i > groups.length / 2 ? "right-0" : "left-0")} style={{ bottom: `min(calc(100% - 24px), calc(${(g.count / top) * 100}% + 6px))` }}>
                  {format(g.from)} to {format(g.to)}: {g.count.toLocaleString()} {unit}
                </span>
              )}
            </button>
          ))}
        </div>
        <ChartMarks marks={marks} top={top} format={(n) => n.toLocaleString()} />
        {median && (
          <span dir="ltr" role="note" aria-label={`Middle value: ${format(middle)}`} className="pointer-events-none absolute inset-y-0 border-s border-dashed border-ink" style={{ left: `${((middle - min) / (max - min)) * 100}%` }}>
            <span className={cn("absolute top-0 whitespace-nowrap rounded-sm bg-card px-1 text-xs font-medium text-ink", (middle - min) / (max - min) > 0.6 ? "right-1" : "left-1")}>Middle {format(middle)}</span>
          </span>
        )}
      </div>
      <span />
      <div aria-hidden dir="ltr" className="relative h-4 text-xs tabular-nums text-muted">
        {groups.map((g, i) => i % every === 0 && <span key={g.from} className={cn("absolute whitespace-nowrap", i > 0 && "-translate-x-1/2")} style={{ left: `${(i / groups.length) * 100}%` }}>{format(g.from)}</span>)}
      </div>
    </div>
  );
}
