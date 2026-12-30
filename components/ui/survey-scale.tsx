"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface SurveyScaleProps {
  /** The question, read out with the numbers. */
  question: React.ReactNode;
  /** What the lowest and highest number mean. */
  low?: string;
  high?: string;
  from?: number;
  to?: number;
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number) => void;
  name?: string;
  disabled?: boolean;
  className?: string;
}

/** A question answered with a number, such as 0 to 10 for how likely people are to recommend you. */
export function SurveyScale({ question, low = "Not likely", high = "Very likely", from = 0, to = 10, value, defaultValue = null, onValueChange, name, disabled, className }: SurveyScaleProps) {
  const auto = React.useId();
  const [own, setOwn] = React.useState(defaultValue);
  const now = value === undefined ? own : value;
  const count = to - from + 1;
  return (
    <fieldset disabled={disabled} className={cn("@container grid w-full min-w-0 gap-3 disabled:opacity-60", className)}>
      <legend className="mb-3 text-sm font-medium text-ink">{question}</legend>
      <div className={cn("grid gap-1", count > 7 ? "grid-cols-6 @md:grid-cols-[repeat(var(--n),minmax(0,1fr))]" : "grid-cols-[repeat(var(--n),minmax(0,1fr))]")} style={{ "--n": count } as React.CSSProperties}>
        {Array.from({ length: count }, (_, i) => from + i).map((n) => (
          <label
            key={n}
            className={cn(
              "relative grid h-10 cursor-pointer place-items-center rounded-input border border-field-border bg-field text-sm font-medium tabular-nums text-ink shadow-field transition-[background-color,border-color] duration-[var(--dur-micro)] hover:field-hover",
              "has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-accent-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
            )}
          >
            <input
              type="radio"
              name={name ?? auto}
              value={n}
              checked={now === n}
              onChange={() => { setOwn(n); onValueChange?.(n); }}
              aria-label={n === from ? `${n}, ${low}` : n === to ? `${n}, ${high}` : undefined}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {n}
          </label>
        ))}
      </div>
      <p aria-hidden className="flex justify-between gap-4 text-xs text-muted"><span>{low}</span><span className="text-end">{high}</span></p>
    </fieldset>
  );
}
