"use client";

import * as React from "react";
import { CopyIcon, PlusIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { Switch } from "./switch";
import { TimeField, type Time } from "./time-field";

/** One stretch of time, in minutes after midnight. An end at or before the start runs into the next day. */
export interface OpenRange { from: number; to: number }
/** Seven days, Sunday first, as Date.getDay() counts. An empty day is closed. */
export type WeekHours = OpenRange[][];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY = 1440;
const toTime = (m: number): Time => ({ hours: Math.floor(m / 60) % 24, minutes: m % 60 });
const toMinutes = (t: Time) => t.hours * 60 + t.minutes;
const long = (r: OpenRange) => (r.to > r.from ? r.to - r.from : r.to + DAY - r.from);

/** Whether the place is open at a moment, by that date's local clock. */
export function isOpen(hours: WeekHours, at: Date) {
  const now = at.getHours() * 60 + at.getMinutes(), day = at.getDay();
  return (hours[day] ?? []).some((r) => now >= r.from && now < r.from + long(r))
    || (hours[(day + 6) % 7] ?? []).some((r) => now + DAY < r.from + long(r));
}

/** Days whose hours run into each other, including past midnight into the next day. */
export function clashes(hours: WeekHours) {
  const all = hours.flatMap((ranges, day) => ranges.map((r) => ({ day, start: day * DAY + r.from, end: day * DAY + r.from + long(r) })));
  const bad = new Set<number>();
  for (const a of all) for (const b of all) {
    if (a === b) continue;
    // Saturday night can also meet Sunday morning, a week round.
    if ([0, 7 * DAY].some((w) => a.start < b.start + w && b.start + w < a.end) || a.start === b.start) bad.add(a.day);
  }
  return [...bad].sort((a, b) => a - b);
}

export interface OpeningHoursProps {
  value: WeekHours;
  onValueChange: (value: WeekHours) => void;
  hour12?: boolean;
  className?: string;
}

/** Hours for each day of the week, with breaks, and a menu that copies one day to the others. */
export function OpeningHours({ value, onValueChange, hour12, className }: OpeningHoursProps) {
  const bad = clashes(value);
  const set = (day: number, ranges: OpenRange[]) => onValueChange(Array.from({ length: 7 }, (_, i) => (i === day ? ranges : value[i] ?? [])));
  const copy = (from: number, to: number[]) => onValueChange(Array.from({ length: 7 }, (_, i) => (to.includes(i) ? value[from].map((r) => ({ ...r })) : value[i] ?? [])));

  return (
    <ul className={cn("@container grid divide-y divide-rule", className)}>
      {ORDER.map((day) => {
        const ranges = value[day] ?? [];
        const name = DAYS[day];
        const last = ranges.at(-1);
        return (
          <li key={day} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 py-3 @lg:grid-cols-[9rem_minmax(0,1fr)_auto]">
            <label className="flex h-9 items-center gap-3 text-sm font-medium">
              <Switch checked={ranges.length > 0} onCheckedChange={(on) => set(day, on ? [{ from: 540, to: 1020 }] : [])} />
              {name}
            </label>
            <div className="col-span-2 row-start-2 grid content-start gap-2 @lg:col-span-1 @lg:col-start-2 @lg:row-start-1">
              {ranges.length === 0 && <p className="flex h-9 items-center text-sm text-muted">Closed</p>}
              {ranges.map((r, i) => {
                const change = (next: Partial<OpenRange>) => set(day, ranges.map((x, j) => (j === i ? { ...x, ...next } : x)));
                return (
                  <div key={i} className="flex flex-wrap items-center gap-1 sm:gap-2">
                    <TimeField aria-label={`${name}, opens`} hour12={hour12} step={15} value={toTime(r.from)} onValueChange={(t) => change({ from: toMinutes(t) })} />
                    <span className="text-sm text-muted">to</span>
                    <TimeField aria-label={`${name}, closes`} hour12={hour12} step={15} value={toTime(r.to)} onValueChange={(t) => change({ to: toMinutes(t) })} />
                    {ranges.length > 1 && <IconButton size="icon-sm" label={`Remove ${name} hours ${i + 1}`} icon={<XIcon />} onClick={() => set(day, ranges.filter((_, j) => j !== i))} />}
                    {r.to <= r.from && <span className="text-xs text-muted">Next day</span>}
                  </div>
                );
              })}
              {bad.includes(day) && <p role="alert" className="text-xs text-danger-wash-ink">These hours overlap.</p>}
            </div>
            <div className="col-start-2 row-start-1 flex @lg:col-start-3">
              {last && (
                <>
                  <IconButton size="icon" label={`Add a break on ${name}`} icon={<PlusIcon />} disabled={ranges.length > 3 || last.to <= last.from || last.to > DAY - 120} onClick={() => set(day, [...ranges, { from: last.to + 60, to: Math.min(last.to + 240, DAY - 1) }])} />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" aria-label={`Copy ${name} to other days`}><CopyIcon /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => copy(day, [1, 2, 3, 4, 5])}>Copy to Monday to Friday</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => copy(day, [6, 0])}>Copy to the weekend</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => copy(day, ORDER)}>Copy to every day</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
