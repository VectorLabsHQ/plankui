import * as React from "react";
import { ClockIcon } from "@plankui/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

const toMinutes = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const toTime = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

/** Every time from `min` to `max`, as "HH:MM". */
export function timeSlots(min: string, max: string, step: number) {
  const out: string[] = [];
  for (let n = toMinutes(min); n <= Math.min(toMinutes(max), 1439); n += Math.max(1, step)) out.push(toTime(n));
  return out;
}

export interface TimePickerProps {
  /** A time as "HH:MM", on the 24-hour clock. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  /** Minutes between two times. */
  step?: number;
  /** Times that cannot be picked. */
  taken?: string[];
  /** Show 2:30 PM instead of 14:30. */
  hour12?: boolean;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/** A list of times to pick from, for bookings and opening times. */
export function TimePicker({ value, defaultValue, onValueChange, min = "00:00", max = "23:59", step = 30, taken = [], hour12, placeholder = "Pick a time", name, disabled, ...rest }: TimePickerProps) {
  const show = (t: string) => {
    if (!hour12) return t;
    const h = Number(t.slice(0, 2));
    return `${h % 12 || 12}${t.slice(2)} ${h < 12 ? "AM" : "PM"}`;
  };
  return (
    <Select value={value} defaultValue={defaultValue} onValueChange={onValueChange} name={name} disabled={disabled}>
      <SelectTrigger {...rest}>
        <span className="flex min-w-0 items-center gap-2 tabular-nums"><ClockIcon aria-hidden className="size-4 shrink-0 text-muted" /><SelectValue placeholder={placeholder} /></span>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {timeSlots(min, max, step).map((t) => <SelectItem key={t} value={t} disabled={taken.includes(t)} className="tabular-nums">{show(t)}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
