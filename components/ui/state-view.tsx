"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { Skeleton } from "./skeleton";

export type ViewState = "loading" | "empty" | "error" | "ready";

export interface StateViewProps {
  state: ViewState;
  /** Shown when ready. */
  children: React.ReactNode;
  /** Your own loading shape. Defaults to a few grey rows. */
  loading?: React.ReactNode;
  /** Shown when there is nothing yet: what is missing and how to add the first one. */
  empty?: React.ReactNode;
  /** What went wrong, in words the reader can act on. */
  error?: React.ReactNode;
  onRetry?: () => void;
  /** Waits this long before showing the loading shape, so quick answers do not flash. */
  delay?: number;
  className?: string;
}

/** One frame for loading, empty, error and ready. It glides between their heights, so the page below never jumps. */
export function StateView({ state, children, loading, empty, error = "This did not load. Check your connection and try again.", onRetry, delay = 150, className }: StateViewProps) {
  const inner = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number>();
  const [waited, setWaited] = React.useState(false);

  React.useEffect(() => {
    setWaited(false);
    if (state !== "loading") return;
    const t = setTimeout(() => setWaited(true), delay);
    return () => clearTimeout(t);
  }, [state, delay]);

  React.useEffect(() => {
    if (!inner.current || typeof ResizeObserver === "undefined") return;
    const el = inner.current;
    const watch = new ResizeObserver(() => setHeight(el.offsetHeight));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <div
      aria-busy={state === "loading"}
      className={cn("overflow-clip transition-[height] duration-[var(--dur-spring)] ease-[var(--spring)] [overflow-clip-margin:4px] motion-reduce:transition-none", className)}
      style={{ height }}
    >
      <div ref={inner}>
        <div key={state} className={cn(state !== "loading" && "vx-fade-up")}>
          {state === "loading" && (
            <div className={cn("transition-opacity duration-[var(--dur-short)]", waited ? "opacity-100" : "opacity-0")}>
              {loading ?? <div className="grid gap-3">{[100, 84, 92].map((w) => <Skeleton key={w} className="h-10" style={{ width: `${w}%` }} />)}</div>}
            </div>
          )}
          {state === "empty" && (empty ?? <EmptyState title="Nothing here yet" />)}
          {state === "error" && (
            <div role="alert" className="grid justify-items-start gap-3 rounded-card bg-danger-wash p-4 text-sm text-danger-wash-ink">
              <div>{error}</div>
              {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}>Try again</Button>}
            </div>
          )}
          {state === "ready" && children}
        </div>
      </div>
      <p role="status" className="sr-only">{state === "loading" && waited ? "Loading" : state === "ready" ? "Loaded" : ""}</p>
    </div>
  );
}
