"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { blendFrom, ChartLegend, ChartMarks, niceMax, type ChartMark } from "./bar-chart";

export interface StackedBarDatum {
  label: string;
  /** One value per series, in the same order. */
  values: readonly number[];
}

export interface StackedBarSeries {
  name: string;
  /** Any CSS colour. Defaults to the accent, then --chart-2 to --chart-5. */
  color?: string;
}

export interface StackedBarChartProps {
  data: StackedBarDatum[];
  series: StackedBarSeries[];
  height?: number;
  /** Format values in the tooltip, the legend and the axis. */
  format?: (n: number) => string;
  /** Number of horizontal guide lines. */
  ticks?: number;
  /** Stretch every bar to the full height, to compare shares instead of amounts. */
  percent?: boolean;
  /** Show the value axis. Turn off in tight cards. */
  axis?: boolean;
  /** Target lines and bands, on the same scale as the axis. */
  marks?: ChartMark[];
  /** Show each series with its total. */
  legend?: boolean;
  className?: string;
  "aria-label"?: string;
}

const COLORS = ["var(--accent)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/** Each part's share of its bar, in whole numbers that add up to 100. Parts below zero count as zero. */
export function wholeShares(values: readonly number[]): number[] {
  const parts = values.map((v) => Math.max(0, v || 0));
  const total = parts.reduce((a, v) => a + v, 0);
  if (!total) return parts.map(() => 0);
  const exact = parts.map((v) => (v / total) * 100);
  const out = exact.map(Math.floor);
  const left = 100 - out.reduce((a, v) => a + v, 0);
  exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => out[i]++);
  return out;
}

/** Bars split into parts that add up to a total. Hover or focus a bar for its numbers. */
export function StackedBarChart({ data, series, height = 200, format = (n) => n.toLocaleString(), ticks = 4, percent = false, axis = true, marks = [], legend = true, className, ...rest }: StackedBarChartProps) {
  const [hover, setHover] = React.useState<number | null>(null);
  const [part, setPart] = React.useState<number | null>(null);
  const bars = data.map((d) => {
    const values = series.map((_, i) => Math.max(0, d.values[i] || 0));
    return { label: d.label, values, shares: percent ? wholeShares(values) : [], total: values.reduce((a, v) => a + v, 0) };
  });
  const top = percent ? 100 : niceMax(Math.max(...bars.map((b) => b.total), ...marks.map((m) => Math.max(m.value, m.to ?? 0)), 1));
  const color = (i: number) => series[i].color ?? COLORS[i % 5];
  const tick = percent ? (n: number) => `${n}%` : format;
  const read = (b: (typeof bars)[number], i: number) => (percent ? `${format(b.values[i])} (${b.shares[i]}%)` : format(b.values[i]));
  // The first part sits at the bottom of the bar, so lists read from the top down.
  const down = series.map((_, i) => i).reverse();
  // The axis is as wide as its longest number, which is not always the top one.
  const names = Array.from({ length: ticks + 1 }, (_, i) => tick(Math.round((top - (top / ticks) * i) * 100) / 100));

  return (
    <div className={cn("grid gap-4", className)}>
      <div className={cn("grid gap-x-3 gap-y-2", axis ? "grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-[0_minmax(0,1fr)] gap-x-0")} role="group" aria-label={rest["aria-label"] ?? "Stacked bar chart"}>
        <div aria-hidden className={cn("relative text-end text-xs tabular-nums text-muted", !axis && "invisible")} style={{ height }}>
          {axis && <span className="invisible">{names.reduce((a, b) => (b.length > a.length ? b : a))}</span>}
          {axis && names.map((name, i) => (
            <span key={i} className="absolute end-0 -translate-y-1/2" style={{ top: `${(i / ticks) * 100}%` }}>{name}</span>
          ))}
        </div>
        <div className="relative" style={{ height }}>
          {Array.from({ length: ticks + 1 }, (_, i) => (
            <span key={i} aria-hidden className="absolute inset-x-0 border-t border-dashed border-[var(--chart-bar-guide,var(--rule))]" style={{ top: `${(i / ticks) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-stretch gap-[6%] px-[2%]" onMouseLeave={() => setHover(null)}>
            {bars.map((b, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${b.label}: ${series.map((s, j) => `${s.name} ${read(b, j)}`).join(", ")}. Total ${format(b.total)}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="relative flex-1 rounded-[calc(var(--chart-bar-radius,6px)*var(--radius-factor))] bg-[var(--chart-track,var(--paper-2))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <span
                  className={cn("vx-bar absolute inset-x-0 bottom-0 flex flex-col-reverse gap-px overflow-hidden rounded-[calc(var(--chart-bar-radius,6px)*var(--radius-factor))] transition-[height,opacity] duration-[var(--dur-spring)] ease-[var(--spring)]", hover !== null && hover !== i && "opacity-35")}
                  style={{ height: percent ? (b.total ? "100%" : 0) : `${(b.total / top) * 100}%`, animationDelay: `${i * 35}ms` }}
                >
                  {b.values.map((v, j) => v > 0 && (
                    <span
                      key={j}
                      className={cn("min-h-0 basis-0 transition-opacity duration-[var(--dur-micro)]", part !== null && part !== j && "opacity-25")}
                      style={{ flexGrow: v, backgroundImage: `linear-gradient(to top, ${blendFrom(color(j))}, ${color(j)})` }} // taste-skill-ignore: the chart style blend (solid in Flat and Brutal)
                    />
                  ))}
                </span>
                {hover === i && (
                  <span
                    className={cn(
                      "vx-fade-up pointer-events-none absolute bottom-2 z-10 grid w-max max-w-40 gap-1 rounded-input bg-graphite px-3 py-2 text-start text-xs text-graphite-ink shadow-pop",
                      // Open away from the edge, so the numbers never leave the chart.
                      i < bars.length / 2 ? "start-full ms-2" : "end-full me-2",
                    )}
                  >
                    <span className="flex justify-between gap-4 font-medium"><span>{b.label}</span><span className="tabular-nums">{format(b.total)}</span></span>
                    {down.map((j) => (
                      <span key={j} className="flex items-center gap-2">
                        <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: color(j) }} />
                        <span className="min-w-0 flex-1 truncate">{series[j].name}</span>
                        <span className="tabular-nums">{percent ? `${b.shares[j]}%` : format(b.values[j])}</span>
                      </span>
                    ))}
                  </span>
                )}
              </button>
            ))}
          </div>
          <ChartMarks marks={marks} top={top} format={tick} />
        </div>
        <span />
        <div aria-hidden className="flex gap-[6%] px-[2%] text-center text-xs text-muted">
          {bars.map((b, i) => <span key={i} className="-mx-[3%] flex-1 truncate">{b.label}</span>)}
        </div>
      </div>
      {legend && <ChartLegend hover={part} onHover={setPart} items={series.map((s, i) => ({ label: s.name, value: format(bars.reduce((a, b) => a + b.values[i], 0)), color: color(i) }))} />}
    </div>
  );
}
