"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { DatePicker } from "./date-picker";
import { NativeSelect } from "./native-select";
import { NumberInput } from "./number-input";

export interface Repeat {
  every: number;
  unit: "day" | "week" | "month" | "year";
  /** For weeks: 0 is Sunday, 6 is Saturday. */
  days?: number[];
  /** Last day it may happen. */
  until?: Date;
  /** Or how many times it happens. */
  count?: number;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const weekOrder = (d: number) => (d + 6) % 7;
const daysOf = (r: Repeat, start: Date) => [...(r.days?.length ? r.days : [start.getDay()])].sort((a, b) => weekOrder(a) - weekOrder(b));

/** The rule in words, such as "Every 2 weeks on Monday and Thursday, 10 times". */
export function describeRepeat(r: Repeat, start: Date, locale?: string) {
  const base = r.every === 1 ? `Every ${r.unit}` : `Every ${r.every} ${r.unit}s`;
  const on = r.unit === "week" ? ` on ${list(daysOf(r, start).map((d) => DAYS[d]))}`
    : r.unit === "month" ? ` on day ${start.getDate()}`
    : r.unit === "year" ? ` on ${start.toLocaleDateString(locale, { day: "numeric", month: "long" })}` : "";
  const end = r.until ? `, until ${r.until.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}` : r.count ? `, ${r.count} ${r.count === 1 ? "time" : "times"}` : "";
  return base + on + end;
}

/** The next dates, counting the start when it fits. Months without the day (31 in April) are skipped, as calendars do. */
export function nextDates(r: Repeat, start: Date, max: number) {
  const out: Date[] = [];
  const every = Math.max(1, Math.floor(r.every));
  const limit = Math.min(max, r.count ?? Infinity);
  const last = r.until && new Date(r.until.getFullYear(), r.until.getMonth(), r.until.getDate(), 23, 59, 59);
  const make = (y: number, m: number, d: number) => new Date(y, m, d, start.getHours(), start.getMinutes());
  const y = start.getFullYear(), m = start.getMonth(), d = start.getDate();
  for (let i = 0; i < 5000 && out.length < limit; i++) {
    const step = i * every;
    const found = r.unit === "day" ? [make(y, m, d + step)]
      : r.unit === "week" ? daysOf(r, start).map((w) => make(y, m, d - weekOrder(start.getDay()) + step * 7 + weekOrder(w)))
      : [r.unit === "month" ? make(y, m + step, d) : make(y + step, m, d)].filter((x) => x.getDate() === d);
    for (const x of found) {
      if (last && x > last) return out;
      if (x >= start && out.length < limit) out.push(x);
    }
  }
  return out;
}

/** The rule as an iCalendar RRULE, for calendar files and scheduling libraries. */
export function toRRule(r: Repeat, start: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return [
    `FREQ=${{ day: "DAILY", week: "WEEKLY", month: "MONTHLY", year: "YEARLY" }[r.unit]}`,
    r.every > 1 && `INTERVAL=${r.every}`,
    r.unit === "week" && `BYDAY=${daysOf(r, start).map((d) => DAYS[d].slice(0, 2).toUpperCase()).join(",")}`,
    r.until ? `UNTIL=${r.until.getFullYear()}${p(r.until.getMonth() + 1)}${p(r.until.getDate())}T235959` : r.count && `COUNT=${r.count}`,
  ].filter(Boolean).join(";");
}

export interface RepeatPickerProps {
  /** The first time it happens. Months and years follow its day. */
  start: Date;
  value: Repeat;
  onValueChange: (value: Repeat) => void;
  locale?: string;
  className?: string;
}

/** Sets how often something happens and when it stops, and says the rule back in words. */
export function RepeatPicker({ start, value, onValueChange, locale, className }: RepeatPickerProps) {
  const id = React.useId();
  const days = daysOf(value, start);
  const ends = value.until ? "until" : value.count ? "count" : "never";
  const end = (to: string) => onValueChange({
    ...value,
    until: to === "until" ? new Date(start.getFullYear(), start.getMonth() + 3, start.getDate()) : undefined,
    count: to === "count" ? 10 : undefined,
  });
  const soon = nextDates(value, start, 4);
  const row = "flex flex-wrap items-center gap-3";
  const name = "w-16 shrink-0 text-sm font-medium";

  return (
    <div role="group" aria-label="Repeat" className={cn("grid gap-4", className)}>
      <div className={row}>
        <span id={`${id}-every`} className={name}>Every</span>
        <NumberInput aria-label="Every" min={1} max={99} value={value.every} onValueChange={(every) => onValueChange({ ...value, every })} />
        <NativeSelect aria-label="Unit" value={value.unit} onChange={(e) => onValueChange({ ...value, unit: e.target.value as Repeat["unit"] })}>
          {(["day", "week", "month", "year"] as const).map((u) => <option key={u} value={u}>{value.every === 1 ? u : `${u}s`}</option>)}
        </NativeSelect>
      </div>
      {value.unit === "week" && (
        <div role="group" aria-labelledby={`${id}-on`} className={row}>
          <span id={`${id}-on`} className={name}>On</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const on = days.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  aria-label={DAYS[d]}
                  onClick={() => { const next = on ? days.filter((x) => x !== d) : [...days, d]; if (next.length) onValueChange({ ...value, days: next }); }}
                  className={cn(
                    "vx-press grid size-8 place-items-center rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    on ? "bg-accent text-accent-ink" : "bg-paper-3 text-ink-2 hover:text-ink",
                  )}
                >
                  {DAYS[d][0]}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className={row}>
        <span className={name}>Ends</span>
        <NativeSelect aria-label="Ends" value={ends} onChange={(e) => end(e.target.value)}>
          <option value="never">Never</option>
          <option value="until">On a day</option>
          <option value="count">After</option>
        </NativeSelect>
        {value.until && <DatePicker aria-label="Last day" className="w-44" value={value.until} isDisabled={(d) => d < start} onValueChange={(until) => onValueChange({ ...value, until })} />}
        {!value.until && value.count && <><NumberInput aria-label="Times" min={1} max={999} value={value.count} onValueChange={(count) => onValueChange({ ...value, count })} /><span className="text-sm text-muted">{value.count === 1 ? "time" : "times"}</span></>}
      </div>
      <div aria-live="polite" className="grid gap-1 rounded-card bg-paper-2 p-4 text-sm">
        <p className="font-medium">{describeRepeat(value, start, locale)}</p>
        <p className="text-muted">{soon.length ? `Next: ${soon.map((d) => d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })).join(", ")}` : "No dates fit this rule."}</p>
      </div>
    </div>
  );
}
