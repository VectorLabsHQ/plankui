"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface SwipeAction {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  tone?: "neutral" | "accent" | "danger";
}

export interface SwipeActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shown when the row is pulled to the left. */
  actions: SwipeAction[];
  /** Shown when the row is pulled to the right. */
  leading?: SwipeAction[];
}

const tones = { neutral: "bg-paper-3 text-ink", accent: "bg-accent text-accent-ink", danger: "bg-danger text-white" };

/**
 * A list row with buttons behind it. Swipe or scroll sideways, drag with a mouse, or press Tab: a button that gets
 * focus slides into view. The browser's own scrolling does the work, so it feels like the rest of the phone.
 */
export function SwipeActions({ actions, leading = [], className, children, ...props }: SwipeActionsProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const row = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const rest = React.useCallback((behavior: ScrollBehavior) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ref.current && row.current) ref.current.scrollTo({ left: row.current.offsetLeft, behavior: still ? "instant" : behavior });
  }, []);
  // Leading buttons sit before the row, so start on the row itself.
  React.useLayoutEffect(() => rest("instant"), [rest, leading.length]);

  const buttons = (list: SwipeAction[]) => list.map((a) => (
    <button key={a.label} type="button" onClick={() => { a.onSelect(); rest("smooth"); }} className={cn("flex w-20 shrink-0 snap-end flex-col items-center justify-center gap-1 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current [&_svg]:size-5", tones[a.tone ?? "neutral"])}>
      {a.icon}{a.label}
    </button>
  ));
  const end = () => {
    const d = drag.current;
    const el = ref.current;
    drag.current = null;
    if (!d || !el) return;
    el.style.scrollSnapType = "";
    if (!d.moved) return;
    // Right to left the scroll runs from 0 down, so every distance is mirrored before it is compared.
    const flip = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const home = row.current!.offsetLeft * flip;
    const max = el.scrollWidth - el.clientWidth;
    const now = el.scrollLeft * flip - home;
    el.scrollTo({ left: (now > (max - home) / 2 && now > 0 ? max : now < -home / 2 ? 0 : home) * flip, behavior: "smooth" });
  };
  return (
    <div
      ref={ref}
      className={cn("relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) rest("smooth"); }}
      onKeyDown={(e) => { if (e.key === "Escape") rest("smooth"); }}
      onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, from: e.currentTarget.scrollLeft, moved: false }; }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        if (!d.moved && Math.abs(e.clientX - d.x) < 6) return;
        if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.style.scrollSnapType = "none"; }
        e.currentTarget.scrollLeft = d.from + d.x - e.clientX;
      }}
      onPointerUp={end}
      onPointerCancel={end}
      {...props}
    >
      {buttons(leading)}
      <div ref={row} className="w-full shrink-0 snap-center select-none">{children}</div>
      {buttons(actions)}
    </div>
  );
}
