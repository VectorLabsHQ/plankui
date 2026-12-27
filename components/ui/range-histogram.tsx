"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Slider } from "./slider";

export interface RangeHistogramProps {
  /** How many items fall in each equal step between min and max. */
  counts: number[];
  min: number;
  max: number;
  step?: number;
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (range: [number, number]) => void;
  /** What the range filters, such as "Price per night". */
  label: string;
  format?: (n: number) => string;
  className?: string;
}

/** A two-handle range with bars showing where the items are, so people do not filter down to nothing. */
export function RangeHistogram({ counts, min, max, step = 1, value, defaultValue, onValueChange, label, format = (n) => n.toLocaleString(), className }: RangeHistogramProps) {
  const [inner, setInner] = React.useState<[number, number]>(defaultValue ?? [min, max]);
  const [from, to] = value ?? inner;
  const top = Math.max(...counts, 1);
  const width = (max - min) / counts.length;
  const inside = (i: number) => { const mid = min + (i + 0.5) * width; return mid >= from && mid <= to; };
  const found = counts.reduce((n, c, i) => n + (inside(i) ? c : 0), 0);
  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted">{format(from)} to {format(to)}</span>
      </div>
      <div>
        {/* Half a handle of padding on each side lines the bars up with the track. */}
        <div aria-hidden className="flex h-16 items-end gap-1 px-[10px]" /* plankui-allow S1: half of the 20 px handle */>
          {counts.map((c, i) => (
            <span key={i} className={cn("min-w-0 flex-1 rounded-t-sm transition-colors duration-[var(--dur-short)]", inside(i) ? "bg-accent" : "bg-paper-3")} style={{ height: `${Math.max(4, (c / top) * 100)}%` }} />
          ))}
        </div>
        <Slider
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={[from, to]}
          onValueChange={(v) => { const next: [number, number] = [v[0], v[1]]; setInner(next); onValueChange?.(next); }}
        />
      </div>
      <p role="status" className="text-sm text-muted"><span className="font-medium tabular-nums text-ink">{found.toLocaleString()}</span> {found === 1 ? "match" : "matches"}</p>
    </div>
  );
}
