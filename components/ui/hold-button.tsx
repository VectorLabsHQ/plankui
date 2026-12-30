"use client";

import * as React from "react";
import { CheckIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Called once the button has been held for the whole duration. */
  onConfirm: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  /** Text shown after confirming. */
  doneLabel?: React.ReactNode;
  tone?: "danger" | "accent";
}

/** A button that acts only after being held down, for steps that cannot be undone. Works with a held Space or Enter key too. */
export function HoldButton({ onConfirm, duration = 1200, doneLabel = "Done", tone = "danger", className, children, disabled, ...props }: HoldButtonProps) {
  const [state, setState] = React.useState<"idle" | "holding" | "done">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const hint = React.useId();
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    if (disabled || state !== "idle") return;
    setState("holding");
    timer.current = setTimeout(() => { setState("done"); onConfirm(); }, duration);
  };
  const stop = () => {
    clearTimeout(timer.current);
    setState((s) => (s === "holding" ? "idle" : s));
  };

  return (
    <button
      type="button"
      {...props}
      disabled={disabled}
      aria-describedby={hint}
      onPointerDown={(e) => { if (e.button === 0) start(); }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={stop}
      onBlur={stop}
      className={cn(
        "relative inline-flex h-10 touch-none select-none items-center justify-center overflow-hidden rounded-input px-4 text-sm font-medium",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50",
        tone === "danger" ? "bg-danger-wash text-danger-wash-ink" : "bg-accent-wash text-accent-wash-ink",
        className,
      )}
    >
      {/* The fill grows with the hold and falls back quickly when let go. */}
      <span
        aria-hidden
        className={cn("absolute inset-0 origin-left rtl:origin-right opacity-24 transition-transform ease-linear", tone === "danger" ? "bg-danger" : "bg-accent")}
        style={{ transform: `scaleX(${state === "idle" ? 0 : 1})`, transitionDuration: state === "holding" ? `${duration}ms` : "160ms" }}
      />
      <span className="relative flex items-center gap-2 [&_svg]:size-4">
        {state === "done" ? <><CheckIcon aria-hidden className="vx-check" />{doneLabel}</> : children}
      </span>
      <span id={hint} className="sr-only">Press and hold to confirm.</span>
      <span role="status" className="sr-only">{state === "done" ? doneLabel : ""}</span>
    </button>
  );
}
