"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { ChartLegend } from "./bar-chart";
import { wholeShares } from "./stacked-bar-chart";

export interface PieSlice {
  label: string;
  value: number;
  color?: string;
}

/** An SVG path for a slice between two angles (in turns, clockwise from the top) and two radii, around 0,0. */
export function slicePath(from: number, to: number, outer: number, inner = 0) {
  // A whole turn would start and end on one point and draw nothing.
  const end = Math.min(to, from + 0.99999);
  const at = (turn: number, r: number) => `${(Math.sin(turn * 2 * Math.PI) * r).toFixed(3)} ${(-Math.cos(turn * 2 * Math.PI) * r).toFixed(3)}`;
  const big = end - from > 0.5 ? 1 : 0;
  return `M ${at(from, outer)} A ${outer} ${outer} 0 ${big} 1 ${at(end, outer)} L ${at(end, inner)}${inner ? ` A ${inner} ${inner} 0 ${big} 0 ${at(from, inner)}` : ""} Z`;
}

const palette = ["var(--accent)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export interface PieChartProps {
  /** Best with five slices or fewer. */
  data: PieSlice[];
  /** Pixels. */
  size?: number;
  format?: (n: number) => string;
  className?: string;
  "aria-label"?: string;
}

/** Slices of one whole, with each share in the legend. Hover or tab to a slice for its amount. */
export function PieChart({ data, size = 200, format = (n) => n.toLocaleString(), className, ...rest }: PieChartProps) {
  const [hover, setHover] = React.useState<number | null>(null);
  const total = data.reduce((a, d) => a + Math.max(0, d.value), 0);
  const percent = wholeShares(data.map((d) => d.value));
  let turn = 0;
  return (
    <div className={cn("grid w-full justify-items-center gap-4", className)}>
      <div className="relative max-w-full" style={{ width: size }}>
        <svg viewBox="-52 -52 104 104" className="w-full overflow-visible" role="group" aria-label={rest["aria-label"] ?? "Pie chart"}>
          {!total && <circle r="50" fill="var(--paper-3)" />}
          {data.map((d, i) => {
            const from = turn;
            const part = total ? Math.max(0, d.value) / total : 0;
            turn += part;
            if (!part) return null;
            const mid = (from + part / 2) * 2 * Math.PI;
            const on = hover === i;
            return (
              <path
                key={d.label}
                d={slicePath(from, from + part, 50)}
                fill={d.color ?? palette[i % 5]}
                stroke="var(--card)"
                strokeWidth={part === 1 ? 0 : 1.5}
                strokeLinejoin="round"
                tabIndex={0}
                role="img"
                aria-label={`${d.label}: ${format(d.value)}, ${percent[i]}%`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                style={{ transform: on && part < 1 ? `translate(${Math.sin(mid) * 2}px, ${-Math.cos(mid) * 2}px)` : undefined }}
                className={cn("outline-none transition-[opacity,transform] duration-[var(--dur-short)] focus-visible:stroke-focus", hover !== null && !on && "opacity-40")}
              />
            );
          })}
        </svg>
        {hover !== null && data[hover] && (
          <span className="vx-fade-up pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-input bg-graphite px-2 py-1 text-xs font-medium tabular-nums text-graphite-ink shadow-pop">
            {data[hover].label}: {format(data[hover].value)}
          </span>
        )}
      </div>
      <ChartLegend items={data.map((d, i) => ({ label: d.label, value: `${percent[i]}%`, color: d.color ?? palette[i % 5] }))} hover={hover} onHover={setHover} />
    </div>
  );
}
