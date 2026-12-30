import * as React from "react";
import { cn } from "@/lib/cn";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds for one full loop. Larger is slower. */
  duration?: number;
  /** Scroll left to right instead. */
  reverse?: boolean;
  /** Stop while hovered or while something inside has focus. */
  pauseOnHover?: boolean;
  /** Fade the two ends into the background. */
  fade?: boolean;
  /** Space between items, in px. */
  gap?: number;
}

/**
 * A row of logos, cards or words that scrolls on its own and loops without a seam.
 * The items are drawn twice; the copy is hidden from screen readers. Under reduced motion the row stands still.
 */
export function Marquee({ duration = 30, reverse, pauseOnHover = true, fade = true, gap = 32, className, style, children, ...props }: MarqueeProps) {
  const row = (copy: boolean) => (
    <div aria-hidden={copy || undefined} className="flex shrink-0 items-center" style={{ gap, paddingInlineEnd: gap }}>
      {children}
    </div>
  );
  return (
    <div
      className={cn("vx-marquee relative flex overflow-hidden", className)}
      style={{
        ...(fade ? { maskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)" } : null), // taste-skill-ignore: edge fade mask, not a fill
        ...style,
      }}
      {...props}
    >
      <div
        className="vx-marquee-row flex w-max"
        data-reverse={reverse || undefined}
        data-pause={pauseOnHover || undefined}
        style={{ "--marquee-dur": `${duration}s` } as React.CSSProperties}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
