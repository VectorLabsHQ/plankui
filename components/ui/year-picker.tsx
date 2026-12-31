"use client";

import * as React from "react";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { fieldBase } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface YearPickerProps {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (year: number) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

const PAGE = 12;

/** Picks a year from pages of twelve, for reports, cars and graduation years. */
export function YearPicker({ value, defaultValue = null, onValueChange, min = 1900, max = 2100, placeholder = "Pick a year", name, disabled, className, ...rest }: YearPickerProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const current = value === undefined ? own : value;
  const clamp = (y: number) => Math.min(max, Math.max(min, y));
  const start = clamp(current ?? new Date().getFullYear());
  const [at, setAt] = React.useState(start);
  const grid = React.useRef<HTMLDivElement>(null);
  const move = React.useRef(false);
  const valueId = React.useId();
  // Pages are counted back from the last year, so the newest page is always full.
  const last = max - Math.floor((max - at) / PAGE) * PAGE;
  const years = Array.from({ length: PAGE }, (_, i) => last - PAGE + 1 + i);

  React.useEffect(() => {
    if (move.current) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    move.current = false;
  }, [at]);

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setAt(start); }}>
      <PopoverTrigger disabled={disabled} className={cn(fieldBase, "flex h-9 items-center gap-2 px-3 text-start", className)} {...rest} aria-describedby={[rest.id || rest["aria-label"] ? valueId : null, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined}>
        <CalendarIcon aria-hidden className="size-4 shrink-0 text-muted" />
        <span id={valueId} className={cn("truncate tabular-nums", current === null && "text-muted")}>{current ?? placeholder}</span>
      </PopoverTrigger>
      {name && <input type="hidden" name={name} value={current ?? ""} />}
      <PopoverContent aria-label={rest["aria-label"] ?? placeholder} align="start" className="grid w-64 gap-3">
        <div className="flex items-center justify-between">
          <IconButton label="Earlier years" icon={<ChevronLeftIcon className="rtl:rotate-180" />} size="icon-sm" disabled={years[0] <= min} onClick={() => setAt(clamp(at - PAGE))} />
          <p aria-live="polite" className="text-sm font-semibold tabular-nums">{Math.max(min, years[0])} to {last}</p>
          <IconButton label="Later years" icon={<ChevronRightIcon className="rtl:rotate-180" />} size="icon-sm" disabled={last >= max} onClick={() => setAt(clamp(at + PAGE))} />
        </div>
        <div
          ref={grid}
          role="group"
          aria-label="Years"
          className="grid grid-cols-3 gap-1"
          onKeyDown={(e) => {
            const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
            const by = { ArrowRight: flip, ArrowLeft: -flip, ArrowDown: 3, ArrowUp: -3, PageDown: PAGE, PageUp: -PAGE, Home: years[0] - at, End: last - at }[e.key];
            if (by === undefined) return;
            e.preventDefault();
            move.current = clamp(at + by) !== at;
            setAt(clamp(at + by));
          }}
        >
          {years.map((y) => (
            <button
              key={y}
              type="button"
              autoFocus={y === at}
              tabIndex={y === at ? 0 : -1}
              disabled={y < min}
              aria-pressed={y === current}
              onClick={() => { setOwn(y); onValueChange?.(y); setOpen(false); }}
              className={cn("h-9 rounded-input text-sm font-medium tabular-nums text-ink hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus disabled:invisible", y === new Date().getFullYear() && "text-accent", y === current && "bg-accent text-accent-ink hover:bg-accent-hover")}
            >
              {y}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
