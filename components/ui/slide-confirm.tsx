"use client";

import * as React from "react";
import { ArrowRightIcon, CheckIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface SlideConfirmProps {
  /** What sliding does, such as "Slide to pay $48.00". */
  label: string;
  doneLabel?: string;
  /** Called when the handle reaches the end. A rejected promise sends the handle back. */
  onConfirm: () => void | Promise<unknown>;
  disabled?: boolean;
  className?: string;
}

const HANDLE = 40;
const INSET = 4;

/** A handle dragged across a track to confirm. The arrow keys move it, and End goes straight to confirm. */
export function SlideConfirm({ label, doneLabel = "Confirmed", onConfirm, disabled, className }: SlideConfirmProps) {
  const track = React.useRef<HTMLDivElement>(null);
  const grab = React.useRef<number | null>(null);
  const [x, setX] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle");
  const [failed, setFailed] = React.useState(false);

  const span = () => (track.current?.clientWidth ?? 0) - HANDLE - INSET * 2;
  const finish = async () => {
    setX(1);
    setFailed(false);
    setState("busy");
    try {
      await onConfirm();
      setState("done");
    } catch {
      setState("idle");
      setX(0);
      setFailed(true);
    }
  };
  const release = () => {
    if (grab.current === null) return;
    grab.current = null;
    setDragging(false);
    if (x > 0.94) void finish();
    else setX(0);
  };
  const locked = disabled || state !== "idle";

  return (
    <div className={cn("grid gap-2", className)}>
      <div
        ref={track}
        className={cn("relative h-12 w-full select-none overflow-hidden rounded-pill bg-paper-3 text-sm font-medium text-ink-2 [container-type:inline-size]", disabled && "opacity-50")}
      >
        <span aria-hidden className="absolute inset-0 grid place-items-center px-12 text-center" style={{ opacity: state === "idle" ? 1 - x * 1.4 : 0 }}>{label}</span>
        <span
          aria-hidden
          className={cn("absolute inset-y-0 left-0 rounded-pill bg-accent", !dragging && "transition-[width] duration-[var(--dur-spring)] ease-[var(--spring)]")}
          style={{ width: x === 0 ? 0 : `calc(${HANDLE + INSET * 2}px + (100cqw - ${HANDLE + INSET * 2}px) * ${x})` }}
        />
        {state !== "idle" && <span aria-hidden className="vx-fade-up absolute inset-0 grid place-items-center text-accent-ink">{state === "done" ? doneLabel : "Working"}</span>}
        <button
          type="button"
          role="slider"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(x * 100)}
          aria-valuetext={state === "done" ? doneLabel : `${Math.round(x * 100)}%`}
          aria-disabled={locked || undefined}
          disabled={disabled}
          onPointerDown={(e) => {
            if (locked) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            grab.current = e.clientX - x * span();
            setDragging(true);
          }}
          onPointerMove={(e) => { if (grab.current !== null) setX(Math.min(1, Math.max(0, (e.clientX - grab.current) / span()))); }}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if (locked) return;
            const to = { ArrowRight: x + 0.2, ArrowUp: x + 0.2, ArrowLeft: x - 0.2, ArrowDown: x - 0.2, Home: 0, End: 1 }[e.key];
            if (to === undefined) return;
            e.preventDefault();
            if (to > 0.94) void finish();
            else setX(Math.max(0, to));
          }}
          className={cn(
            "absolute left-1 top-1 grid size-10 touch-none place-items-center rounded-full bg-key-face text-graphite shadow-key [&_svg]:size-4",
            "cursor-grab focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:cursor-grabbing",
            !dragging && "transition-transform duration-[var(--dur-spring)] ease-[var(--spring)]",
          )}
          style={{ transform: `translateX(calc((100cqw - ${HANDLE + INSET * 2}px) * ${x}))` }}
        >
          {state === "done" ? <CheckIcon className="vx-check" /> : <ArrowRightIcon />}
        </button>
      </div>
      <p role="status" className={cn("text-sm", failed ? "text-danger" : "sr-only")}>{failed ? "That did not go through. Slide again to retry." : state === "done" ? doneLabel : ""}</p>
    </div>
  );
}
