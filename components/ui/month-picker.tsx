"use client";

import * as React from "react";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { fieldBase } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const key = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, "0")}`;

export interface MonthPickerProps {
  /** A month as "YYYY-MM". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** First and last month that can be picked, as "YYYY-MM". */
  min?: string;
  max?: string;
  /** Language for the month names. */
  locale?: string;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/** Picks a month and a year, for reports, card dates and billing periods. */
export function MonthPicker({ value, defaultValue = "", onValueChange, min, max, locale, placeholder = "Pick a month", name, disabled, className, ...rest }: MonthPickerProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const current = value ?? own;
  const today = new Date();
  // Months are counted from year 0, so the arrows can walk from one year into the next.
  const start = current ? Number(current.slice(0, 4)) * 12 + Number(current.slice(5)) - 1 : today.getFullYear() * 12 + today.getMonth();
  const [at, setAt] = React.useState(start);
  const valueId = React.useId();
  const grid = React.useRef<HTMLDivElement>(null);
  const move = React.useRef(false);
  const year = Math.floor(at / 12);
  const label = (m: number, month: "short" | "long") => new Date(2024, m, 1).toLocaleDateString(locale, { month });
  const off = (k: string) => (!!min && k < min) || (!!max && k > max);

  React.useEffect(() => {
    if (move.current) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    move.current = false;
  }, [at]);

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setAt(start); }}>
      <PopoverTrigger disabled={disabled} className={cn(fieldBase, "flex h-9 items-center gap-2 px-3 text-start", className)} {...rest} aria-describedby={[rest.id || rest["aria-label"] ? valueId : null, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined}>
        <CalendarIcon aria-hidden className="size-4 shrink-0 text-muted" />
        <span id={valueId} className={cn("truncate", !current && "text-muted")}>{current ? `${label(Number(current.slice(5)) - 1, "long")} ${current.slice(0, 4)}` : placeholder}</span>
      </PopoverTrigger>
      {name && <input type="hidden" name={name} value={current} />}
      <PopoverContent aria-label={rest["aria-label"] ?? placeholder} align="start" className="grid w-64 gap-3">
        <div className="flex items-center justify-between">
          <IconButton label="Previous year" icon={<ChevronLeftIcon className="rtl:rotate-180" />} size="icon-sm" onClick={() => setAt(at - 12)} />
          <p aria-live="polite" className="text-sm font-semibold tabular-nums">{year}</p>
          <IconButton label="Next year" icon={<ChevronRightIcon className="rtl:rotate-180" />} size="icon-sm" onClick={() => setAt(at + 12)} />
        </div>
        <div
          ref={grid}
          role="group"
          aria-label="Months"
          className="grid grid-cols-3 gap-1"
          onKeyDown={(e) => {
            const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
            const by = { ArrowRight: flip, ArrowLeft: -flip, ArrowDown: 3, ArrowUp: -3, PageDown: 12, PageUp: -12, Home: -(at % 12), End: 11 - (at % 12) }[e.key];
            if (by === undefined) return;
            e.preventDefault();
            move.current = true;
            setAt(at + by);
          }}
        >
          {Array.from({ length: 12 }, (_, m) => {
            const k = key(year, m);
            return (
              <button
                key={m}
                type="button"
                autoFocus={at % 12 === m}
                tabIndex={at % 12 === m ? 0 : -1}
                aria-label={`${label(m, "long")} ${year}`}
                aria-pressed={k === current}
                aria-disabled={off(k) || undefined}
                onClick={() => {
                  if (off(k)) return;
                  setOwn(k);
                  onValueChange?.(k);
                  setOpen(false);
                }}
                className={cn(
                  "h-9 rounded-input text-sm font-medium text-ink hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-40",
                  k === key(today.getFullYear(), today.getMonth()) && "text-accent",
                  k === current && "bg-accent text-accent-ink hover:bg-accent-hover",
                )}
              >
                {label(m, "short")}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
