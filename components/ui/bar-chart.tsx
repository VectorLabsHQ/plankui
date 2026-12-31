"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface BarDatum {
  label: string;
  value: number;
  /** Any CSS colour for this bar; wins over `colorful`. */
  color?: string;
  /** A second value, drawn beside the bar, such as last month. Needs the chart's `compare`. */
  compare?: number;
  /** The lowest and highest likely value, drawn as an error bar. */
  range?: readonly [low: number, high: number];
}

/** A value worth pointing at: a target line, or a band when `to` is set. */
export interface ChartMark {
  value: number;
  to?: number;
  label?: string;
  color?: string;
}

/** Lines and bands over a chart whose axis runs from 0 to `top`. */
export function ChartMarks({ marks, top, format }: { marks: ChartMark[]; top: number; format: (n: number) => string }) {
  const at = (n: number) => Math.min(100, Math.max(0, (n / top) * 100));
  return marks.map((m, i) => {
    const color = m.color ?? "var(--ink-2)";
    const low = at(Math.min(m.value, m.to ?? m.value));
    const high = at(Math.max(m.value, m.to ?? m.value));
    return (
      <span key={i} role="note" aria-label={`${m.label ?? "Mark"}: ${format(m.value)}${m.to === undefined ? "" : ` to ${format(m.to)}`}`} className="pointer-events-none absolute inset-x-0" style={{ bottom: `${low}%`, height: `${high - low}%` }}>
        {m.to !== undefined && <span className="absolute inset-0 opacity-15" style={{ background: color }} />}
        <span className="absolute inset-x-0 top-0 border-t border-dashed" style={{ borderColor: color }} />
        {m.label && <span className={cn("absolute end-0 rounded-sm bg-card px-1 text-xs font-medium text-ink", high > 88 ? "top-1" : "bottom-full mb-1")}>{m.label}</span>}
      </span>
    );
  });
}

/** A note about one value. Numbered on the chart and explained under it. */
export interface ChartNote {
  /** Index of the label it belongs to. */
  at: number;
  text: string;
  /** Which line, when a chart has several. The first one unless you say so. */
  series?: number;
}

const noteDot = "grid size-5 place-items-center rounded-full bg-graphite text-xs font-semibold tabular-nums text-graphite-ink";
/** The number that sits on the chart. Place it with `style`. */
export function ChartPin({ n, style }: { n: number; style: React.CSSProperties }) {
  return <span aria-hidden className={cn("pointer-events-none absolute -translate-x-1/2", noteDot)} style={style}>{n}</span>;
}
/** What each number means, under the chart. */
export function ChartNotes({ notes, labels, className }: { notes: ChartNote[]; labels: string[]; className?: string }) {
  return (
    <ol className={cn("grid gap-2 text-xs text-ink-2", className)}>
      {notes.map((n, i) => <li key={i} className="flex gap-2"><span aria-hidden className={cn("shrink-0", noteDot)}>{i + 1}</span><span className="pt-px"><span className="font-medium text-ink">{labels[n.at]}</span> {n.text}</span></li>)}
    </ol>
  );
}

export interface BarChartProps {
  data: BarDatum[];
  height?: number;
  /** Format values in the tooltip and axis. */
  format?: (n: number) => string;
  /** Number of horizontal guide lines. */
  ticks?: number;
  /** Index drawn in the full accent; the rest use a lighter tint. */
  highlight?: number;
  /** Show the value axis on the left. Turn off in tight cards. */
  axis?: boolean;
  /** Give every bar its own series colour: the accent, then --chart-2 to --chart-5. */
  colorful?: boolean;
  /** Draw each `data[].compare` as a paired bar. Its colour defaults to a tint of the accent. */
  compare?: { name: string; color?: string };
  /** Draw a dashed line at the mean of the values. */
  average?: boolean;
  /** Target lines and bands. */
  marks?: ChartMark[];
  /** Numbered notes over the bars, explained in a list under the chart. */
  notes?: ChartNote[];
  className?: string;
  "aria-label"?: string;
}

/** Each bar blends up from its partner hue into its colour; solid in Flat and Brutal. */
const barFill = (c: string) => `linear-gradient(to top, ${blendFrom(c)}, ${c})`;  // taste-skill-ignore: the chart style blend (solid in Flat and Brutal)
const SERIES = ["var(--accent)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/** Rounded bars on a track. Bars grow in one after another; hover or focus a bar for its value. */
export function BarChart({ data, height = 200, format = (n) => n.toLocaleString(), ticks = 4, highlight, axis = true, colorful = false, compare, average = false, marks = [], notes = [], className, ...rest }: BarChartProps) {
  const pins = notes.filter((n) => data[n.at]).sort((a, b) => a.at - b.at);
  const max = Math.max(...data.map((d) => Math.max(d.value, compare ? d.compare ?? 0 : 0, d.range?.[1] ?? 0)), ...marks.map((m) => Math.max(m.value, m.to ?? 0)), 1);
  const top = niceMax(max);
  const mean = data.reduce((a, d) => a + d.value, 0) / (data.length || 1);
  // The axis is as wide as its longest number, which is not always the top one: 12.5 is wider than 50.
  const names = Array.from({ length: ticks + 1 }, (_, i) => format(Math.round((top - (top / ticks) * i) * 100) / 100));
  const [hover, setHover] = React.useState<number | null>(null);
  return (
    <div className={cn("grid gap-x-3 gap-y-2", axis ? "grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-[0_minmax(0,1fr)] gap-x-0", className)} role="group" aria-label={rest["aria-label"] ?? "Bar chart"}>
      <div className={cn("relative text-end text-xs tabular-nums text-muted", !axis && "invisible")} style={{ height }}>
        {axis && <span aria-hidden className="invisible">{names.reduce((a, b) => (b.length > a.length ? b : a))}</span>}
        {axis && names.map((name, i) => (
          <span key={i} className="absolute end-0 -translate-y-1/2" style={{ top: `${(i / ticks) * 100}%` }}>{name}</span>
        ))}
      </div>
      <div className="relative" style={{ height }}>
        {Array.from({ length: ticks + 1 }, (_, i) => (
          <span key={i} aria-hidden className="absolute inset-x-0 border-t border-dashed border-[var(--chart-bar-guide,var(--rule))]" style={{ top: `${(i / ticks) * 100}%` }} />
        ))}
        <div className="absolute inset-0 flex items-stretch gap-[6%] px-[2%]" onMouseLeave={() => setHover(null)}>
          {data.map((d, i) => {
            const pct = (d.value / top) * 100;
            const other = compare ? d.compare : undefined;
            const high = Math.max(pct, ((other ?? 0) / top) * 100, ((d.range?.[1] ?? 0) / top) * 100);
            const on = hover === i || (hover === null && (highlight === i || !!compare));
            return (
              <button
                key={i}
                type="button"
                aria-label={`${d.label}: ${format(d.value)}${other === undefined ? "" : `, ${compare!.name} ${format(other)}`}${d.range ? `, between ${format(d.range[0])} and ${format(d.range[1])}` : ""}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="group relative flex-1 rounded-[calc(var(--chart-bar-radius,6px)*var(--radius-factor))] bg-[var(--chart-track,var(--paper-2))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {other !== undefined && (
                  <span
                    className={cn("vx-bar absolute bottom-0 start-0 end-[54%] rounded-[calc(4px*var(--radius-factor))] transition-[height,opacity] duration-[var(--dur-spring)] ease-[var(--spring)]", hover !== null && hover !== i && "opacity-35")}
                    style={{ height: `${(other / top) * 100}%`, animationDelay: `${i * 35}ms`, background: compare!.color ?? "color-mix(in oklab, var(--accent) 50%, var(--card))" }}
                  />
                )}
                <span
                  className={cn(
                    "vx-bar absolute inset-0 rounded-[calc(var(--chart-bar-radius,6px)*var(--radius-factor))] transition-[clip-path,opacity] duration-[var(--dur-spring)] ease-[var(--spring)]",
                    other !== undefined && "start-[54%]",
                    on ? "opacity-100" : hover !== null ? "opacity-35" : highlight === undefined ? "opacity-100" : "opacity-80",
                  )}
                  style={{ backgroundImage: barFill(d.color ?? (colorful ? SERIES[i % 5] : SERIES[0])), backgroundSize: `100% ${Math.max(pct, 1)}%`, backgroundPosition: "bottom", backgroundRepeat: "no-repeat", clipPath: `inset(${100 - pct}% 0 0 0 round calc(var(--chart-bar-radius, 6px) * var(--radius-factor)))`, animationDelay: `${i * 35}ms` }}
                />
                {d.range && (
                  <span aria-hidden className={cn("absolute w-3 -translate-x-1/2 border-y-2 border-ink rtl:translate-x-1/2", other === undefined ? "start-1/2" : "start-[77%]")} style={{ bottom: `${(d.range[0] / top) * 100}%`, height: `${((d.range[1] - d.range[0]) / top) * 100}%` }}>
                    <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-ink" />
                  </span>
                )}
                {pins.map((n, k) => n.at === i && <ChartPin key={k} n={k + 1} style={{ left: "50%", bottom: high > 88 ? `calc(${high}% - 28px)` : `calc(${high}% + 8px)` }} />)}
                {hover === i && (
                  <span className="vx-fade-up pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-input bg-graphite px-2 py-1 text-xs font-medium text-graphite-ink shadow-pop" style={{ bottom: `calc(${high}% + 8px)` }}>
                    {d.label} · {format(d.value)}{other !== undefined && `, ${compare!.name} ${format(other)}`}{d.range && ` (${format(d.range[0])} to ${format(d.range[1])})`}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {marks.length > 0 && <ChartMarks marks={marks} top={top} format={format} />}
        {average && <span aria-hidden className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink-2" style={{ bottom: `${(mean / top) * 100}%` }} />}
      </div>
      <span />
      {/* Each label may use half the gap on either side of its bar, so short names fit under thin bars. */}
      <div className="flex gap-[6%] px-[2%] text-center text-xs text-muted">
        {data.map((d, i) => <span key={i} className="-mx-[3%] flex-1 truncate">{d.label}</span>)}
      </div>
      {pins.length > 0 && <ChartNotes notes={pins} labels={data.map((d) => d.label)} className="col-span-full pt-1" />}
    </div>
  );
}

/** Round a maximum up to a tidy axis value. */
export function niceMax(n: number) {
  const p = Math.pow(10, Math.floor(Math.log10(n)));
  const m = n / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

/* ───────── Shared chart helpers, used by the other charts ───────── */

export interface LegendItem {
  label: string;
  value: React.ReactNode;
  color: string;
}

/** One tile per series: a swatch, its name and its value. Tiles fill every row; four go two by two when narrow. */
export function ChartLegend({ items, hover = null, onHover, className }: { items: LegendItem[]; hover?: number | null; onHover?: (i: number | null) => void; className?: string }) {
  return (
    <div className={cn("@container w-full [contain-intrinsic-inline-size:12rem]", className)}>
      <ul className={cn("gap-2", items.length === 4 ? "grid grid-cols-2 @md:grid-cols-4" : "flex flex-wrap")}>
        {items.map((d, i) => (
          <li
            key={d.label}
            onMouseEnter={() => onHover?.(i)}
            onMouseLeave={() => onHover?.(null)}
            className={cn("grid min-w-0 flex-[1_1_6rem] gap-1 rounded-input bg-[var(--chart-tile,var(--paper-2))] px-2 py-2 @3xs:px-3 transition-opacity duration-[var(--dur-micro)]", hover !== null && hover !== i && "opacity-45")}
          >
            <span className="flex min-w-0 items-center gap-1 text-xs text-muted @3xs:gap-2">
              <span aria-hidden className="size-2.5 shrink-0 rounded-[calc(3px*var(--radius-factor))]" style={{ background: d.color }} />
              <span className="min-w-0 truncate">{d.label}</span>
            </span>
            <span className="text-sm font-medium tabular-nums text-ink">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A point on a chart, in SVG units. */
export type Point = readonly [number, number];

function sign(n: number) {
  return n < 0 ? -1 : 1;
}

/**
 * A smooth SVG path through the points, using monotone cubic interpolation (the "monotone" curve most chart
 * libraries default to). It bends gently through every point without overshooting, so a line never dips
 * below a real minimum or rises above a real maximum between two values.
 */
export function smoothPath(pts: readonly Point[]): string {
  const n = pts.length;
  if (!n) return "";
  if (n < 3) return pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");

  // Slope of each segment, then a tangent at each point that keeps the curve monotone between points.
  const h = pts.slice(1).map(([x], i) => x - pts[i][0]);
  const s = pts.slice(1).map(([, y], i) => (y - pts[i][1]) / (h[i] || 1));
  const t = pts.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const [s0, s1, h0, h1] = [s[i - 1], s[i], h[i - 1], h[i]];
    const p = (s0 * h1 + s1 * h0) / (h0 + h1);
    return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
  });
  // The ends lean into their neighbour instead of starting flat.
  t[0] = (3 * s[0] - t[1]) / 2;
  t[n - 1] = (3 * s[n - 2] - t[n - 2]) / 2;

  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const k = h[i] / 3;
    d += ` C ${x0 + k} ${y0 + t[i] * k}, ${x1 - k} ${y1 - t[i + 1] * k}, ${x1} ${y1}`;
  }
  return d;
}

/**
 * The partner colour a series blends from: the same colour turned around the hue wheel and lifted, by amounts
 * each style sets (--chart-shift, --chart-lift). In Flat and Brutal both are 0, so charts stay solid.
 */
export function blendFrom(color: string) {
  return `oklch(from ${color} calc(l + var(--chart-lift, 0)) c calc(h + var(--chart-shift, 0)))`;
}
