"use client";

import * as React from "react";
import { HourglassIcon } from "@plankui/icons";
import { Input, type InputProps } from "./input";

/** Reads "1h 30m", "1:30", "1.5h", "90 min" or "90" as minutes. Null when it makes no sense. */
export function parseDuration(text: string): number | null {
  const t = text.trim().toLowerCase().replace(",", ".");
  if (!t) return null;
  const clock = /^(\d+):([0-5]?\d)$/.exec(t);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t));
  const m = /^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours))?\s*(?:(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)?)?$/.exec(t);
  if (!m || (!m[1] && !m[2])) return null;
  return Math.round(Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0));
}

/** 90 becomes "1h 30m". */
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(" ");
}

export interface DurationInputProps extends Omit<InputProps, "value" | "defaultValue" | "min" | "max" | "step"> {
  /** Minutes. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (minutes: number | null) => void;
  min?: number;
  max?: number;
  /** Minutes added or taken by the arrow keys. */
  step?: number;
}

/** A length of time, typed the way people say it: 1h 30m, 1:30 or 90. Tidied up when they leave the field. */
export const DurationInput = React.forwardRef<HTMLInputElement, DurationInputProps>(
  ({ value, defaultValue = null, onValueChange, min = 0, max = Infinity, step = 15, name, onBlur, onKeyDown, ...props }, ref) => {
    const [own, setOwn] = React.useState(defaultValue);
    const now = value === undefined ? own : value;
    const [draft, setDraft] = React.useState<string | null>(null);
    const [wrong, setWrong] = React.useState(false);
    const set = (n: number | null) => {
      const next = n === null ? null : Math.min(max, Math.max(min, n));
      setOwn(next);
      setWrong(false);
      setDraft(null);
      if (next !== now) onValueChange?.(next);
    };
    const settle = () => {
      if (draft === null) return;
      const n = parseDuration(draft);
      if (n === null && draft.trim()) setWrong(true);
      else set(n);
    };
    return (
      <>
        <Input
          ref={ref}
          leading={<HourglassIcon />}
          placeholder="1h 30m"
          autoComplete="off"
          {...props}
          aria-invalid={props["aria-invalid"] ?? (wrong || undefined)}
          value={draft ?? (now === null ? "" : formatDuration(now))}
          onChange={(e) => { setDraft(e.target.value); setWrong(false); }}
          onBlur={(e) => { settle(); onBlur?.(e); }}
          onKeyDown={(e) => {
            if (e.key === "Enter") settle();
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              set(((draft === null ? now : parseDuration(draft)) ?? 0) + (e.key === "ArrowUp" ? step : -step));
            }
            onKeyDown?.(e);
          }}
        />
        {name && <input type="hidden" name={name} value={now ?? ""} />}
      </>
    );
  },
);
DurationInput.displayName = "DurationInput";
