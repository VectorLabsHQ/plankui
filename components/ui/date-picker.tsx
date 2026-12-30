"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { CalendarDaysIcon, ChevronDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { menuCheck, menuItem, menuLabel, menuPanel } from "./menu-styles";
import { Calendar, type DateRange } from "./calendar";

const trigger = cn(
  "vx-glass flex h-9 w-full items-center gap-2 rounded-input border border-field-border bg-field ps-3 pe-10 text-start text-sm text-ink shadow-field relative",
  "hover:field-hover focus-visible:field-focus focus-visible:outline-none disabled:opacity-50",
);
const panel = cn(menuPanel, "p-3");

/** A label takes over a button's name, so the picked date is read out as its description instead. */
const describe = (p: { id?: string; "aria-label"?: string; "aria-describedby"?: string }, valueId: string) =>
  [p.id || p["aria-label"] ? valueId : null, p["aria-describedby"]].filter(Boolean).join(" ") || undefined;

const fmt = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export interface DatePickerProps {
  value?: Date | null;
  onValueChange?: (date: Date) => void;
  placeholder?: string;
  isDisabled?: (date: Date) => boolean;
  className?: string;
  "aria-label"?: string;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/** A field that opens a calendar. Picking a day closes it. */
export function DatePicker({ value, onValueChange, placeholder = "Pick a date", isDisabled, className, ...rest }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const valueId = React.useId();
  const [inner, setInner] = React.useState<Date | null>(null);
  const current = value === undefined ? inner : value;
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger className={cn(trigger, className)} {...rest} aria-describedby={describe(rest, valueId)}>
        <CalendarDaysIcon className="size-4 shrink-0 text-muted" />
        <span id={valueId} className={cn("truncate", !current && "text-muted")}>{current ? fmt(current) : placeholder}</span>
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content aria-label={rest["aria-label"] ?? placeholder} align="start" sideOffset={6} className={panel}>
          <Calendar
            value={current}
            isDisabled={isDisabled}
            onValueChange={(d) => {
              setInner(d);
              onValueChange?.(d);
              setOpen(false);
            }}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export interface DateRangePickerProps {
  value?: DateRange;
  onValueChange?: (range: DateRange) => void;
  placeholder?: string;
  /** Quick ranges listed beside the calendar. */
  presets?: { label: string; range: () => DateRange }[];
  className?: string;
  "aria-label"?: string;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

export const defaultPresets = [
  { label: "Today", range: () => ({ from: new Date(), to: new Date() }) },
  { label: "Last 7 days", range: () => ({ from: daysAgo(6), to: new Date() }) },
  { label: "Last 30 days", range: () => ({ from: daysAgo(29), to: new Date() }) },
  { label: "This month", range: () => ({ from: new Date(new Date().getFullYear(), new Date().getMonth(), 1), to: new Date() }) },
];

/** A field that opens a range calendar with quick presets. */
export function DateRangePicker({ value, onValueChange, placeholder = "Pick a range", presets = defaultPresets, className, ...rest }: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const valueId = React.useId();
  const [inner, setInner] = React.useState<DateRange>({});
  const current = value ?? inner;
  const set = (r: DateRange) => {
    setInner(r);
    onValueChange?.(r);
    if (r.from && r.to) setOpen(false);
  };
  const label = current.from ? `${fmt(current.from)}${current.to ? ` – ${fmt(current.to)}` : ""}` : placeholder;
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger className={cn(trigger, className)} {...rest} aria-describedby={describe(rest, valueId)}>
        <CalendarDaysIcon className="size-4 shrink-0 text-muted" />
        <span id={valueId} className={cn("truncate", !current.from && "text-muted")}>{label}</span>
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content aria-label={rest["aria-label"] ?? placeholder} align="start" sideOffset={6} className={cn(panel, "flex max-w-[calc(100vw-1rem)] flex-col gap-3 sm:flex-row")}>
          {presets.length > 0 && (
            <ul className="flex flex-wrap content-start gap-1 border-b border-rule pb-3 sm:grid sm:border-b-0 sm:border-e sm:pb-0 sm:pe-3">
              {presets.map((p) => (
                <li key={p.label}>
                  <button
                    type="button"
                    onClick={() => set(p.range())}
                    className={cn(menuItem, "w-full whitespace-nowrap text-start hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus")}
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Calendar mode="range" range={current} onRangeChange={set} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
