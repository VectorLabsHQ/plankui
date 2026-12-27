"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { fieldBase } from "./input";

export interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type"> {
  /** Amount in the smallest unit, such as cents. null is an empty field. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (minor: number | null) => void;
  /** ISO currency code. */
  currency?: string;
  locale?: string;
}

/** An amount field that groups thousands while typing and gives back whole cents, so no rounding errors reach your data. */
export function MoneyInput({ value, defaultValue = null, onValueChange, currency = "USD", locale = "en-US", className, onBlur, ...props }: MoneyInputProps) {
  const format = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  const parts = React.useMemo(() => {
    const all = format.formatToParts(1234567.8);
    const get = (t: string) => all.find((p) => p.type === t)?.value ?? "";
    return { symbol: get("currency"), group: get("group"), decimal: get("decimal") || ".", after: all.findIndex((p) => p.type === "currency") > 0 };
  }, [format]);

  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const amount = value === undefined ? inner : value;
  const show = (minor: number | null) => (minor === null ? "" : new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(minor / 10 ** digits));
  const [draft, setDraft] = React.useState<string | null>(null);

  const type = (text: string) => {
    // Keep digits and the first decimal mark; everything else, including grouping, is redrawn.
    const [whole = "", ...rest] = text.split(parts.decimal).map((p) => p.replace(/\D/g, ""));
    const cents = rest.join("").slice(0, digits);
    const hasPoint = digits > 0 && text.includes(parts.decimal);
    const clean = whole.replace(/^0+(?=\d)/, "").slice(0, 12);
    if (!clean && !cents) {
      setDraft(hasPoint ? `0${parts.decimal}` : "");
      setInner(null);
      onValueChange?.(null);
      return;
    }
    setDraft(new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Number(clean || 0)) + (hasPoint ? parts.decimal + cents : ""));
    const minor = Number((clean || "0") + cents.padEnd(digits, "0"));
    setInner(minor);
    onValueChange?.(minor);
  };

  return (
    <div className={cn("relative flex items-center", className)}>
      <span aria-hidden className={cn("pointer-events-none absolute z-[1] text-sm text-muted", parts.after ? "right-3" : "left-3")}>{parts.symbol}</span>
      <input
        {...props}
        type="text"
        inputMode={digits ? "decimal" : "numeric"}
        autoComplete="off"
        value={draft ?? show(amount)}
        onChange={(e) => type(e.target.value)}
        onBlur={(e) => { setDraft(null); onBlur?.(e); }}
        className={cn(fieldBase, "h-9 px-3 tabular-nums", parts.after ? "pr-10" : parts.symbol.length > 1 ? "pl-12" : "pl-8")}
      />
    </div>
  );
}
