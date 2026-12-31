"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

export interface LoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  loading: boolean;
  /** Shown under the spinner and read out. */
  label?: string;
  /** Milliseconds to wait before it shows, so quick answers do not flash. The content is blocked at once. */
  delay?: number;
  children: React.ReactNode;
}

/** Covers one part of a page while it saves or loads, and keeps what is under it from being used. */
export function LoadingOverlay({ loading, label = "Loading", delay = 200, children, className, ...props }: LoadingOverlayProps) {
  const [show, setShow] = React.useState(false);
  const back = React.useRef<HTMLElement | null>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const [blocked, setBlocked] = React.useState(false);
  // Remember where the keyboard was before the content is blocked, and return there after.
  React.useLayoutEffect(() => {
    if (loading) back.current = box.current?.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    setBlocked(loading);
  }, [loading]);
  React.useEffect(() => {
    if (!blocked) {
      setShow(false);
      if (back.current && (document.activeElement === document.body || !document.activeElement)) back.current.focus({ preventScroll: true });
      back.current = null;
      return;
    }
    const t = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(t);
  }, [blocked, delay]);
  return (
    <div aria-busy={loading} className={cn("relative", className)} {...props}>
      <div ref={box} inert={blocked} className={cn("transition-opacity duration-[var(--dur-short)]", show && "opacity-40")}>{children}</div>
      {show && (
        <div className="vx-fade-up absolute inset-0 z-10 grid place-items-center">
          <span className="flex items-center gap-2 rounded-input border border-pop-border bg-pop px-3 py-2 text-sm font-medium text-ink shadow-pop"><Spinner aria-hidden className="size-4" />{label}</span>
        </div>
      )}
      <span role="status" className="sr-only">{show ? label : ""}</span>
    </div>
  );
}
