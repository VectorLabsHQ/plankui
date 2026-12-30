"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface MaintenancePageProps {
  title?: string;
  /** What you are doing and why. */
  description?: React.ReactNode;
  /** When you expect to be back. Counts down, then checks. */
  until?: Date | string;
  /** Called by the button and when the time is up. Return true when the site is back. */
  onCheck?: () => boolean | Promise<boolean>;
  /** What to do once it is back. Reloads the page by default. */
  onBack?: () => void;
  /** What still works, or where to read more. */
  children?: React.ReactNode;
  className?: string;
}

/** Shown while the site is off for work: why, for how long, and whether it is back. */
export function MaintenancePage({ title = "We are doing some work", description = "The site is off for a short while. Your data is safe.", until, onCheck, onBack, children, className }: MaintenancePageProps) {
  const end = until === undefined ? null : new Date(until).getTime();
  const [left, setLeft] = React.useState<number | null>(null);
  const [state, setState] = React.useState<"idle" | "checking" | "still">("idle");
  const check = React.useRef(async () => {});
  check.current = async () => {
    if (!onCheck || state === "checking") return;
    setState("checking");
    const back = await Promise.resolve().then(onCheck).catch(() => false);
    if (back) (onBack ?? (() => window.location.reload()))();
    setState(back ? "idle" : "still");
  };
  React.useEffect(() => {
    if (end === null || Number.isNaN(end)) return;
    const tick = () => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [end]);
  const over = left === 0;
  React.useEffect(() => { if (over) void check.current(); }, [over]);
  const pad = (n: number) => (n < 10 ? `0${n}` : n);
  return (
    <div className={cn("grid min-h-96 w-full place-content-center justify-items-center gap-6 p-8 text-center text-ink", className)}>
      <div className="grid gap-3">
        <h1 className="text-balance text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mx-auto max-w-md text-pretty text-muted">{description}</p>
      </div>
      {left !== null && (left > 0
        ? <p className="grid gap-1"><span className="font-display text-4xl font-semibold tabular-nums tracking-tight">{left >= 3600 && `${Math.floor(left / 3600)}:`}{pad(Math.floor(left / 60) % 60)}:{pad(left % 60)}</span><span className="text-sm text-muted">Back at about {new Date(end!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></p>
        : <p className="text-sm text-muted">It is taking a little longer than planned.</p>)}
      {onCheck && <Button variant="outline" loading={state === "checking"} onClick={() => check.current()}>Check now</Button>}
      <p role="status" className="min-h-5 text-sm text-muted">{state === "still" ? "Not back yet. Try again in a few minutes." : ""}</p>
      {children}
    </div>
  );
}
