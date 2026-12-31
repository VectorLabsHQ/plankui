"use client";

import * as React from "react";
import { CalendarIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { fieldBase } from "./input";

type Part = "day" | "month" | "year";
type Parts = Record<Part, number | null>;

const daysIn = (year: number | null, month: number | null) => (month ? new Date(Date.UTC(2000 + ((year ?? 2000) % 400), month, 0)).getUTCDate() : 31);

/** "2027-02-28" from its parts, or an empty string when the day does not exist. */
export function dateFromParts({ day, month, year }: Parts) {
  if (!day || !month || !year || year < 1000 || day > daysIn(year, month)) return "";
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const partsOf = (iso: string): Parts => {
  const [, y, m, d] = iso.match(/^(\d{4})-(\d\d)-(\d\d)$/) ?? [];
  return { year: y ? Number(y) : null, month: m ? Number(m) : null, day: d ? Number(d) : null };
};

export interface DateFieldProps {
  /** A date as "YYYY-MM-DD", or an empty string. */
  value?: string;
  defaultValue?: string;
  /** Called with a full date, or an empty string while a part is missing. */
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  /** Decides the order: day first, month first or year first. */
  locale?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

const names: Record<Part, [string, string]> = { day: ["Day", "dd"], month: ["Month", "mm"], year: ["Year", "yyyy"] };

/** A date typed in parts, in the order people write it. Best for dates they know by heart, such as a birthday. */
export function DateField({ value, defaultValue = "", onValueChange, min, max, locale, name, disabled, className, ...rest }: DateFieldProps) {
  const [parts, setParts] = React.useState<Parts>(() => partsOf(value ?? defaultValue));
  const typed = React.useRef("");
  const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const id = React.useId();
  const iso = dateFromParts(parts);
  // A new value from outside wins, but an unfinished date is not wiped while people type.
  const seen = React.useRef(value);
  React.useEffect(() => {
    if (value !== undefined && value !== seen.current && value !== iso) setParts(partsOf(value));
    seen.current = value;
  }, [value, iso]);

  // Plain digits in every language, since people type them.
  const layout = React.useMemo(() => new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric", calendar: "gregory", numberingSystem: "latn", timeZone: "UTC" }).formatToParts(Date.UTC(2027, 10, 22)), [locale]);
  const order = layout.filter((p) => p.type in names).map((p) => p.type as Part);
  const limit = (p: Part): [number, number] => (p === "day" ? [1, daysIn(parts.year, parts.month)] : p === "month" ? [1, 12] : [1000, 9999]);
  const set = (patch: Partial<Parts>) => {
    const next = { ...parts, ...patch };
    // From 31 January to February lands on the last day.
    if (next.day && !("day" in patch) && (next.year ?? 1000) >= 1000) next.day = Math.min(next.day, daysIn(next.year, next.month));
    setParts(next);
    const out = dateFromParts(next);
    if (out !== iso) { seen.current = out; onValueChange?.(out); }
  };
  const bump = (p: Part, by: number) => {
    const [lo, hi] = limit(p);
    const today = new Date();
    const n = parts[p];
    if (n === null) return set({ [p]: p === "year" ? today.getFullYear() : p === "month" ? today.getMonth() + 1 : today.getDate() });
    set({ [p]: p === "year" ? Math.min(hi, Math.max(lo, n + by)) : ((n - lo + by + (hi - lo + 1)) % (hi - lo + 1)) + lo });
  };
  const digit = (p: Part, d: string, i: number) => {
    typed.current += d;
    const n = Number(typed.current);
    const top = p === "day" ? 31 : p === "month" ? 12 : 9999;
    if (n > top) { typed.current = d; set({ [p]: Number(d) || null }); return; }
    set({ [p]: n || null });
    // On to the next part once another digit could not fit.
    if (p === "year" ? typed.current.length === 4 : typed.current.length === 2 || n * 10 > top) { typed.current = ""; refs.current[i + 1]?.focus(); }
  };
  const full = parts.day !== null && parts.month !== null && (parts.year ?? 0) >= 1000;
  const wrong = full && (!iso ? "That day does not exist." : min && iso < min ? "That date is too early." : max && iso > max ? "That date is too late." : "");
  let n = -1;
  // Phones have no keys for the parts, and their own date wheel is better.
  const [touch, setTouch] = React.useState(false);
  React.useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);
  if (touch) return (
    <div className={cn("grid gap-2", className)}>
      <input type="date" {...rest} aria-label={rest["aria-labelledby"] ? undefined : rest["aria-label"] ?? "Date"} name={name} disabled={disabled} min={min} max={max} value={iso} onChange={(e) => { const next = partsOf(e.target.value); setParts(next); seen.current = e.target.value; onValueChange?.(dateFromParts(next)); }} aria-invalid={!!wrong || undefined} className={cn(fieldBase, "h-9 px-3")} />
      {wrong && <p role="alert" className="text-xs text-danger-wash-ink">{wrong}</p>}
    </div>
  );
  return (
    <div className={cn("grid gap-2", className)}>
      <div
        role="group"
        aria-label={rest["aria-labelledby"] ? undefined : rest["aria-label"] ?? "Date"}
        aria-labelledby={rest["aria-labelledby"]}
        aria-describedby={[rest["aria-describedby"], wrong ? `${id}-error` : null].filter(Boolean).join(" ") || undefined}
        aria-disabled={disabled || undefined}
        onPaste={(e) => {
          const p = partsOf(e.clipboardData.getData("text").trim());
          if (dateFromParts(p)) { e.preventDefault(); set(p); }
        }}
        className={cn("vx-glass flex h-9 items-center rounded-input border border-field-border bg-field px-3 text-sm text-ink shadow-field focus-within:field-focus", wrong && "border-danger", disabled && "pointer-events-none opacity-60")}
      >
        <CalendarIcon aria-hidden className="me-2 size-4 shrink-0 text-muted" />
        <span dir="ltr" className="flex items-center">
          {layout.map((piece, k) => {
            if (!(piece.type in names)) return <span key={k} aria-hidden className="whitespace-pre text-muted">{piece.value}</span>;
            const p = piece.type as Part;
            const i = ++n;
            const [lo, hi] = limit(p);
            const v = parts[p];
            return (
              <span
                key={k}
                ref={(el) => { refs.current[i] = el; }}
                role="spinbutton"
                tabIndex={disabled ? -1 : 0}
                aria-label={names[p][0]}
                aria-valuenow={v ?? undefined}
                aria-valuetext={v === null ? "Empty" : p === "month" ? new Date(2027, v - 1, 1).toLocaleDateString(locale, { month: "long" }) : String(v)}
                aria-valuemin={lo}
                aria-valuemax={hi}
                aria-invalid={!!wrong || undefined}
                onBlur={() => { typed.current = ""; }}
                onKeyDown={(e) => {
                  if (e.metaKey || e.ctrlKey || e.altKey) return;
                  if (e.key === "ArrowUp") bump(p, 1);
                  else if (e.key === "ArrowDown") bump(p, -1);
                  else if (e.key === "PageUp") bump(p, p === "year" ? 10 : 5);
                  else if (e.key === "PageDown") bump(p, p === "year" ? -10 : -5);
                  else if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
                  else if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
                  else if (e.key === "Backspace" || e.key === "Delete") { typed.current = ""; if (v === null) refs.current[i - 1]?.focus(); else set({ [p]: null }); }
                  else if (/^\d$/.test(e.key)) digit(p, e.key, i);
                  else if (/^[/.\- ]$/.test(e.key)) refs.current[Math.min(i + 1, order.length - 1)]?.focus();
                  else return;
                  e.preventDefault();
                }}
                className={cn("rounded-sm px-1 tabular-nums outline-none focus:bg-accent focus:text-accent-ink", v === null && "text-muted")}
              >
                {v === null ? names[p][1] : String(v).padStart(p === "year" ? 4 : 2, "0")}
              </span>
            );
          })}
        </span>
      </div>
      {wrong && <p id={`${id}-error`} role="alert" className="text-xs text-danger-wash-ink">{wrong}</p>}
      {name && <input type="hidden" name={name} value={wrong ? "" : iso} disabled={disabled} />}
    </div>
  );
}
