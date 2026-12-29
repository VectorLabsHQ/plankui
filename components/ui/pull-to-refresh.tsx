"use client";

import * as React from "react";
import { ArrowDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Spinner } from "./spinner";

export interface PullToRefreshProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fetch again. The spinner stays until the promise settles. */
  onRefresh: () => Promise<unknown>;
  /** Pixels to pull before letting go refreshes. */
  distance?: number;
  /** Text of the button that shows on keyboard focus, for people who cannot pull. */
  label?: string;
}

/** How far the page follows a finger: freely at first, then less and less. */
export const pullBy = (moved: number, distance: number) => (moved <= 0 ? 0 : distance * 1.6 * (1 - Math.exp(-moved / (distance * 1.6))));

/** Pull down at the top of a list to fetch it again. Give it a height: it scrolls inside. */
export function PullToRefresh({ onRefresh, distance = 64, label = "Refresh", className, children, ...props }: PullToRefreshProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const start = React.useRef<{ x: number; y: number } | null>(null);
  const [pull, setPull] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const live = React.useRef({ pull: 0, busy: false });
  live.current = { pull, busy };

  const refresh = async () => {
    if (live.current.busy) return;
    setBusy(true); setSaid("Refreshing");
    try { await onRefresh(); setSaid("Up to date"); } catch { setSaid("Could not refresh"); } finally { setBusy(false); setPull(0); }
  };
  const go = React.useRef(refresh);
  go.current = refresh;

  React.useEffect(() => {
    const el = ref.current!;
    const down = (e: TouchEvent) => { start.current = el.scrollTop <= 0 && e.touches.length === 1 && !live.current.busy ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
    const move = (e: TouchEvent) => {
      if (!start.current) return;
      const y = e.touches[0].clientY - start.current.y;
      if (!live.current.pull && Math.abs(e.touches[0].clientX - start.current.x) > Math.abs(y)) { start.current = null; return; }
      if (y <= 0) { setPull(0); return; }
      e.preventDefault(); // keeps the browser from scrolling or reloading the page
      setPull(pullBy(y, distance));
    };
    const up = () => { if (!start.current) return; start.current = null; if (live.current.pull >= distance) void go.current(); else setPull(0); };
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", up);
    return () => { el.removeEventListener("touchstart", down); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", up); el.removeEventListener("touchcancel", up); };
  }, [distance]);

  const at = busy ? 48 : pull;
  const ready = pull >= distance;
  return (
    <div ref={ref} aria-busy={busy} className={cn("relative overflow-y-auto overscroll-y-contain", className)} {...props}>
      <Button size="sm" variant="secondary" onClick={() => void refresh()} className="absolute left-1/2 top-2 z-10 -translate-x-1/2 not-focus-visible:sr-only">{label}</Button>
      <div aria-hidden className="absolute inset-x-0 top-0 flex items-center justify-center overflow-hidden text-muted" style={{ height: at }}>
        {busy ? <Spinner className="size-5" /> : <ArrowDownIcon className={cn("size-5 transition-transform duration-[var(--dur-micro)]", ready && "rotate-180 text-accent")} />}
      </div>
      <div className={cn(!pull || busy ? "transition-transform duration-200 motion-reduce:transition-none" : "")} style={{ transform: at ? `translateY(${at}px)` : undefined }}>{children}</div>
      <span role="status" className="sr-only">{said}</span>
    </div>
  );
}
