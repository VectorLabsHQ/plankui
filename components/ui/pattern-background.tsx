"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type Pattern = "grid" | "dots" | "lines" | "crosses" | "contours" | "planks";

export interface PatternBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  pattern?: Pattern;
  /** Size of one tile, in pixels. */
  size?: number;
  /** Where the pattern fades out. */
  fade?: "none" | "edges" | "bottom" | "top";
  /** The pattern's colour. Follows the theme by default. */
  color?: string;
  /** Lights the pattern in the accent colour around the pointer. */
  spotlight?: boolean;
}

const TILE: Record<Pattern, (s: number) => React.ReactNode> = {
  grid: (s) => <path d={`M${s} 0V${s}H0`} />,
  dots: (s) => <circle cx={s / 2} cy={s / 2} r="1" fill="currentColor" stroke="none" />,
  lines: (s) => <path d={`M0 ${s}L${s} 0M${-s / 4} ${s / 4}L${s / 4} ${-s / 4}M${s * 0.75} ${s * 1.25}L${s * 1.25} ${s * 0.75}`} />,
  crosses: (s) => <path d={`M${s / 2 - 3} ${s / 2}h6M${s / 2} ${s / 2 - 3}v6`} />,
  contours: (s) => <path d={[0.25, 0.75].map((y) => `M0 ${s * y}C${s * 0.25} ${s * (y - 0.25)} ${s * 0.25} ${s * (y - 0.25)} ${s / 2} ${s * y}S${s * 0.75} ${s * (y + 0.25)} ${s} ${s * y}`).join("")} />,
  // Boards laid in a running bond: each row starts half a board later.
  planks: (s) => <path d={`M0 0H${s}M0 ${s / 4}H${s}M0 ${s / 2}H${s}M0 ${s * 0.75}H${s}M0 0V${s / 4}M${s / 2} ${s / 4}V${s / 2}M0 ${s / 2}V${s * 0.75}M${s / 2} ${s * 0.75}V${s}`} />,
};
const MASK = { none: undefined, edges: "radial-gradient(ellipse at center, #000 30%, transparent 75%)", bottom: "linear-gradient(#000 30%, transparent)", top: "linear-gradient(transparent, #000 70%)" }; // taste-skill-ignore: an alpha mask that fades the pattern, not a painted gradient

/** A quiet drawn pattern behind a section. One small SVG, no canvas, and it follows the theme. */
export function PatternBackground({ pattern = "grid", size = 32, fade = "edges", color = "var(--rule-2)", spotlight = false, className, children, onPointerMove, ...props }: PatternBackgroundProps) {
  const id = React.useId();
  const light = React.useRef<HTMLDivElement>(null);
  const layer = (name: string, ink: string) => (
    <svg aria-hidden className="size-full" style={{ color: ink }}>
      <pattern id={`${id}-${name}`} width={size} height={size} patternUnits="userSpaceOnUse" fill="none" stroke="currentColor">{TILE[pattern](size)}</pattern>
      <rect width="100%" height="100%" fill={`url(#${id}-${name})`} />
    </svg>
  );
  return (
    <div
      {...props}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!light.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        light.current.style.setProperty("--x", `${e.clientX - r.left}px`);
        light.current.style.setProperty("--y", `${e.clientY - r.top}px`);
      }}
      className={cn("group/pattern relative isolate overflow-hidden", className)}
    >
      <div className="pointer-events-none absolute inset-0 -z-10" style={{ maskImage: MASK[fade] }}>
        {layer("base", color)}
        {spotlight && (
          <div ref={light} /* taste-skill-ignore: an alpha mask under the pointer */ className="absolute inset-0 opacity-0 transition-opacity duration-[var(--dur-short)] [mask-image:radial-gradient(160px_circle_at_var(--x,50%)_var(--y,50%),#000,transparent)] group-hover/pattern:opacity-100">
            {layer("light", "var(--accent)")}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
