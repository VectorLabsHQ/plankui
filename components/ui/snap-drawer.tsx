"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

export const SnapDrawer = Sheet;
export const SnapDrawerTrigger = SheetTrigger;
export const SnapDrawerClose = SheetClose;
export const SnapDrawerHeader = SheetHeader;
export const SnapDrawerTitle = SheetTitle;
export const SnapDrawerDescription = SheetDescription;

export interface SnapDrawerContentProps extends Omit<React.ComponentProps<typeof SheetContent>, "side"> {
  /** Heights it stops at, as shares of the screen, smallest first. */
  snapPoints?: number[];
  /** Which of them it opens at. */
  defaultSnap?: number;
  onSnapChange?: (index: number) => void;
}

/** The stop nearest to where a drag would come to rest, or -1 to close. `speed` is in screens per ms, upwards. */
export function nextSnap(height: number, speed: number, points: number[]) {
  const rest = height + speed * 200;
  if (rest < points[0] / 2) return -1;
  return points.reduce((best, p, i) => (Math.abs(p - rest) < Math.abs(points[best] - rest) ? i : best), 0);
}

/** A bottom drawer that stops at set heights. Drag or flick the handle, or focus it and use the arrow keys. */
export function SnapDrawerContent({ snapPoints = [0.35, 0.9], defaultSnap = 0, onSnapChange, className, style, children, ...props }: SnapDrawerContentProps) {
  const [snap, setSnap] = React.useState(defaultSnap);
  const [held, setHeld] = React.useState<number | null>(null);
  const drag = React.useRef<{ y: number; from: number; last: { y: number; t: number }[] } | null>(null);
  const shut = React.useRef<HTMLButtonElement>(null);
  const top = snapPoints.length - 1;
  const at = Math.min(snap, top);
  const go = (i: number) => {
    if (i < 0) return shut.current?.click();
    if (i !== at) onSnapChange?.(i);
    setSnap(i);
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    setHeld(null);
    if (!d || e.type === "pointercancel") return;
    // A press without a drag steps to the next height, and from the tallest back to the first.
    if (Math.abs(e.clientY - d.y) < 4) return go(at === top ? 0 : at + 1);
    const first = d.last.find((p) => e.timeStamp - p.t < 100);
    const speed = first && e.timeStamp > first.t ? (first.y - e.clientY) / (e.timeStamp - first.t) / innerHeight : 0;
    go(nextSnap(d.from + (d.y - e.clientY) / innerHeight, speed, snapPoints));
  };

  return (
    <SheetContent
      {...props}
      side="bottom"
      className={cn("mx-auto max-h-none max-w-2xl gap-0 overflow-hidden p-0", className)}
      style={{ height: `${(held ?? snapPoints[at]) * 100}svh`, transition: held === null ? "height var(--dur-spring) var(--spring)" : "none", ...style }}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label="Drawer height"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={top}
        aria-valuenow={at}
        aria-valuetext={`${Math.round(snapPoints[at] * 100)}% of the screen`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          // Start from the height it has now, so it can be caught while it still moves.
          drag.current = { y: e.clientY, from: e.currentTarget.parentElement!.offsetHeight / innerHeight, last: [{ y: e.clientY, t: e.timeStamp }] };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          d.last = [...d.last.filter((p) => e.timeStamp - p.t < 100), { y: e.clientY, t: e.timeStamp }];
          setHeld(Math.min(snapPoints[top] + 0.02, Math.max(0.05, d.from + (d.y - e.clientY) / innerHeight)));
        }}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          const to = { ArrowUp: Math.min(top, at + 1), ArrowDown: Math.max(0, at - 1), Home: 0, End: top }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          go(to);
        }}
        className="group flex shrink-0 cursor-grab touch-none justify-center py-4 outline-none active:cursor-grabbing"
      >
        <span aria-hidden className="h-1 w-10 rounded-full bg-rule-2 outline-offset-4 outline-focus group-hover:bg-muted group-focus-visible:outline-2" />
      </div>
      <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain px-6 pb-6">{children}</div>
      <SheetClose ref={shut} tabIndex={-1} aria-hidden className="hidden" />
    </SheetContent>
  );
}
