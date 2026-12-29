"use client";

import * as React from "react";
import { CalendarDaysIcon, ChevronDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { menuPanel } from "./menu-styles";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { TimeField } from "./time-field";

export interface DateTimePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  /** Called with the day and time together, or null when cleared. */
  onValueChange?: (value: Date | null) => void;
  placeholder?: string;
  /** Days that cannot be picked. */
  isDisabled?: (date: Date) => boolean;
  /** 12-hour clock with an AM/PM segment. */
  hour12?: boolean;
  /** Minutes moved per arrow press. */
  step?: number;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

/** One field for a day and a time. The calendar keeps the time when the day changes, and the other way round. */
export function DateTimePicker({ value, defaultValue = null, onValueChange, placeholder = "Pick a date and time", isDisabled, hour12, step = 5, disabled, className, ...rest }: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [inner, setInner] = React.useState<Date | null>(defaultValue);
  // The time people set before they pick a day.
  const [time, setTime] = React.useState({ hours: 9, minutes: 0 });
  const current = value === undefined ? inner : value;
  const t = current ? { hours: current.getHours(), minutes: current.getMinutes() } : time;
  const set = (d: Date | null) => { setInner(d); onValueChange?.(d); };
  const join = (d: Date, at: typeof t) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), at.hours, at.minutes);
  const text = current?.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12 });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        disabled={disabled}
        aria-label={rest["aria-label"] ? `${rest["aria-label"]}, ${text ?? "empty"}` : undefined}
        className={cn(
          "vx-glass relative flex h-9 w-full items-center gap-2 rounded-input border border-field-border bg-field pl-3 pr-10 text-left text-sm text-ink shadow-field",
          "hover:field-hover focus-visible:field-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <CalendarDaysIcon aria-hidden className="size-4 shrink-0 text-muted" />
        <span className={cn("truncate tabular-nums", !text && "text-muted")}>{text ?? placeholder}</span>
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className={cn(menuPanel, "w-auto p-3")}>
        <Calendar value={current} isDisabled={isDisabled} onValueChange={(d) => set(join(d, t))} />
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-rule pt-3">
          <span className="text-sm font-medium">Time</span>
          <TimeField aria-label="Time" value={t} hour12={hour12} step={step} onValueChange={(at) => { setTime(at); if (current) set(join(current, at)); }} />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" size="sm" variant="ghost" disabled={!current} onClick={() => set(null)}>Clear</Button>
          <Button type="button" size="sm" disabled={!current} onClick={() => setOpen(false)}>Done</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
