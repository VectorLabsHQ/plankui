"use client";

import * as React from "react";

export interface FormatOptions {
  /** Such as "pt-PT". The reader's own when you leave it out. */
  locale?: string;
  /** Used by money() unless you name another. */
  currency?: string;
  /** Such as "Europe/Lisbon". The reader's own when you leave it out. */
  timeZone?: string;
}
type When = Date | number | string;

const units: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31557600], ["month", 2629800], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
const cache = new Map<string, unknown>();
/** Making an Intl formatter is slow, so each one is made once. */
function once<T>(key: string, make: () => T) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}
/** A day on its own, such as "2027-01-07", means that day where the reader is, not midnight in London. */
const toDate = (d: When) => (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00`) : new Date(d));

/** Numbers, money and dates written the way people in one country write them. Built on Intl, so there is nothing to download. */
export function createFormat({ locale, currency = "EUR", timeZone }: FormatOptions = {}) {
  const number = (n: number, o: Intl.NumberFormatOptions = {}) => once(`n${locale}${JSON.stringify(o)}`, () => new Intl.NumberFormat(locale, o)).format(n);
  const dates = (o: Intl.DateTimeFormatOptions) => once(`d${locale}${timeZone}${JSON.stringify(o)}`, () => new Intl.DateTimeFormat(locale, { timeZone, ...o }));
  return {
    number,
    /** 1284 becomes 1.3K. */
    compact: (n: number) => number(n, { notation: "compact", maximumFractionDigits: 1 }),
    /** 0.125 becomes 12.5%. */
    percent: (n: number, digits = 1) => number(n, { style: "percent", maximumFractionDigits: digits }),
    /** Whole amounts drop the cents unless you ask for them. */
    money: (n: number, { currency: c = currency, cents = !Number.isInteger(n) }: { currency?: string; cents?: boolean } = {}) =>
      number(n, { style: "currency", currency: c, ...(cents ? {} : { minimumFractionDigits: 0, maximumFractionDigits: 0 }) }),
    /** In steps of 1000, as phones and Macs count: 1 kB, 1 MB, 1 GB. */
    bytes: (n: number) => {
      const i = Math.min(4, Math.max(0, Math.floor(Math.log10(Math.abs(n) || 1) / 3)));
      return number(n / 1000 ** i, { style: "unit", unit: ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"][i], unitDisplay: i ? "short" : "long", maximumFractionDigits: 1 });
    },
    date: (d: When, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) => dates(o).format(toDate(d)),
    time: (d: When) => dates({ hour: "numeric", minute: "2-digit" }).format(toDate(d)),
    /** Writes the shared part once: 7 to 9 Jan 2027. */
    range: (from: When, to: When, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) => dates(o).formatRange(toDate(from), toDate(to)),
    /** "yesterday", "in 3 weeks". Pass `now` to keep a list in step. */
    relative: (d: When, now: When = Date.now()) => {
      const s = (toDate(d).getTime() - toDate(now).getTime()) / 1000;
      const at = units.findIndex(([, size]) => Math.abs(Math.round(s / size)) >= 1);
      const [unit, size] = units[at < 0 ? units.length - 1 : at];
      return once(`r${locale}`, () => new Intl.RelativeTimeFormat(locale, { numeric: "auto" })).format(Math.round(s / size), unit);
    },
    /** 5430 seconds becomes 1:30:30. */
    duration: (seconds: number) => {
      const s = Math.max(0, Math.round(seconds));
      const parts = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
      return (parts[0] ? parts : parts.slice(1)).map((p, i) => (i ? String(p).padStart(2, "0") : p)).join(":");
    },
    /** "Mira, Jonas and Ana". */
    list: (items: string[], type: "conjunction" | "disjunction" = "conjunction") => once(`l${locale}${type}`, () => new Intl.ListFormat(locale, { type })).format(items),
    /** plural(3, { one: "file", other: "files" }) is "3 files", with the right form for languages that have more than two. */
    plural: (n: number, forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }) => `${number(n)} ${forms[once(`p${locale}`, () => new Intl.PluralRules(locale)).select(n)] ?? forms.other}`,
  };
}
export type Format = ReturnType<typeof createFormat>;

const Ctx = React.createContext<Format | null>(null);
const standard = createFormat();

/** One place for the language, currency and time zone of everything inside. */
export function FormatProvider({ locale, currency, timeZone, children }: FormatOptions & { children: React.ReactNode }) {
  const value = React.useMemo(() => createFormat({ locale, currency, timeZone }), [locale, currency, timeZone]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useFormat = () => React.useContext(Ctx) ?? standard;
