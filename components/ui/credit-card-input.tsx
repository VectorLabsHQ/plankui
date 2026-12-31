"use client";

import * as React from "react";
import { CreditCardIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export type CardBrand = "Visa" | "Mastercard" | "American Express" | "Discover" | "Diners Club" | "JCB" | "UnionPay" | "Maestro";

const brands: [CardBrand, RegExp, number[]][] = [
  ["Visa", /^4/, [13, 16, 19]],
  ["Mastercard", /^(5[1-5]|2(22[1-9]|2[3-9]|[3-6]|7[01]|720))/, [16]],
  ["American Express", /^3[47]/, [15]],
  ["Diners Club", /^3(0[0-5]|[689])/, [14]],
  ["Discover", /^(6011|65|64[4-9])/, [16, 19]],
  ["JCB", /^35(2[89]|[3-8])/, [16, 17, 18, 19]],
  ["UnionPay", /^62/, [16, 17, 18, 19]],
  ["Maestro", /^(50|5[6-9]|6)/, [12, 13, 14, 15, 16, 17, 18, 19]],
];

/** Whose card a number belongs to, from its first digits. */
export function cardBrand(number: string): CardBrand | null {
  const n = number.replace(/\D/g, "");
  return brands.find(([, start]) => start.test(n))?.[0] ?? null;
}

/** True when the length fits the brand and the check digit is right. */
export function cardNumberOk(number: string) {
  const n = number.replace(/\D/g, "");
  const lengths = brands.find(([, start]) => start.test(n))?.[2] ?? [16];
  if (!lengths.includes(n.length)) return false;
  return [...n].reverse().reduce((sum, d, i) => { const v = i % 2 ? Number(d) * 2 : Number(d); return sum + (v > 9 ? v - 9 : v); }, 0) % 10 === 0;
}

/** True for a real month that has not ended. The text is "MM/YY". */
export function cardExpiryOk(expiry: string, today = new Date()) {
  const [, mm, yy] = expiry.match(/^(\d\d)\D*(\d\d)$/) ?? [];
  if (!mm || Number(mm) < 1 || Number(mm) > 12) return false;
  return new Date(2000 + Number(yy), Number(mm), 1) > today;
}

const group = (n: string, brand: CardBrand | null) => (brand === "American Express" || brand === "Diners Club" ? n.replace(/^(\d{1,4})(\d{1,6})?(\d+)?$/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" ")) : n.replace(/(\d{4})(?=\d)/g, "$1 "));

export interface CreditCardValue {
  /** Digits only. */
  number: string;
  /** "MM/YY". */
  expiry: string;
  cvc: string;
}

export interface CreditCardInputProps {
  /** Called on every change, with whether all three parts are right. */
  onValueChange?: (value: CreditCardValue, complete: boolean, brand: CardBrand | null) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

const none = { number: "", expiry: "", cvc: "" };

/**
 * Card number, expiry and security code in one field. Nothing is stored or sent, and the parts have no names, so a plain
 * form never posts them. Handling real card numbers brings duties under PCI DSS: most shops should use their payment provider's own field.
 */
export function CreditCardInput({ onValueChange, disabled, className, ...rest }: CreditCardInputProps) {
  const [card, setCard] = React.useState<CreditCardValue>(none);
  const [left, setLeft] = React.useState<(keyof CreditCardValue)[]>([]);
  const refs = { number: React.useRef<HTMLInputElement>(null), expiry: React.useRef<HTMLInputElement>(null), cvc: React.useRef<HTMLInputElement>(null) };
  const caret = React.useRef<number | null>(null);
  const id = React.useId();
  const brand = cardBrand(card.number);
  const code = brand === "American Express" ? 4 : 3;
  const ok = (c: CreditCardValue) => ({ number: cardNumberOk(c.number), expiry: cardExpiryOk(c.expiry), cvc: c.cvc.length === (cardBrand(c.number) === "American Express" ? 4 : 3) });
  const now = ok(card);
  const wrong = (["number", "expiry", "cvc"] as const).find((k) => left.includes(k) && card[k] && !now[k]);
  const words = { number: "That card number does not look right.", expiry: "That date has passed or is not a month.", cvc: `The security code has ${code} digits.` };
  const shown = group(card.number, brand);

  // Grouping adds spaces, so put the caret back after the same digit.
  React.useLayoutEffect(() => {
    if (caret.current === null || document.activeElement !== refs.number.current) return;
    let at = 0;
    for (let seen = 0; at < shown.length && seen < caret.current; at++) if (/\d/.test(shown[at])) seen++;
    refs.number.current!.setSelectionRange(at, at);
    caret.current = null;
  });

  const set = (patch: Partial<CreditCardValue>) => {
    const next = { ...card, ...patch };
    setCard(next);
    const o = ok(next);
    onValueChange?.(next, o.number && o.expiry && o.cvc, cardBrand(next.number));
    return o;
  };
  const back = (to: keyof typeof refs) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !e.currentTarget.value) { e.preventDefault(); refs[to].current?.focus(); }
  };
  const part = "h-full min-w-0 bg-transparent text-sm tabular-nums text-ink outline-none placeholder:text-muted/80";
  const common = (k: keyof CreditCardValue) => ({ ref: refs[k], disabled, inputMode: "numeric" as const, "aria-invalid": wrong === k || undefined, "aria-describedby": wrong === k ? `${id}-error` : undefined, onBlur: () => setLeft((l) => (l.includes(k) ? l : [...l, k])) });

  return (
    <div role="group" aria-label={rest["aria-label"] ?? "Card details"} dir="ltr" className={cn("grid w-full gap-2", className)}>
      <div className={cn("vx-glass flex h-9 items-center gap-2 rounded-input border border-field-border bg-field px-3 shadow-field focus-within:field-focus", wrong && "border-danger", disabled && "opacity-60")}>
        <CreditCardIcon aria-hidden className="size-4 shrink-0 text-muted" />
        <input {...common("number")} aria-label="Card number" autoComplete="cc-number" placeholder="1234 1234 1234 1234" value={shown} className={cn(part, "flex-1")}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
            caret.current = e.target.value.slice(0, e.target.selectionStart ?? undefined).replace(/\D/g, "").length;
            const o = set({ number: digits });
            // Some cards are longer than 16 digits, so only jump ahead where the length is certain.
            if (o.number && caret.current === digits.length && ["Mastercard", "American Express", "Diners Club"].includes(cardBrand(digits) ?? "")) refs.expiry.current?.focus();
          }} />
        <input {...common("expiry")} aria-label="Expiry date, month and year" autoComplete="cc-exp" placeholder="MM/YY" value={card.expiry} onKeyDown={back("number")} className={cn(part, "w-12 shrink-0")}
          onChange={(e) => {
            let d = e.target.value.replace(/\D/g, "");
            if (/^[2-9]/.test(d)) d = `0${d}`;
            // Browsers fill in 08/2029 as well as 08/29.
            if (d.length === 6) d = d.slice(0, 2) + d.slice(4);
            d = d.slice(0, 4);
            const o = set({ expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d });
            if (o.expiry) refs.cvc.current?.focus();
          }} />
        <input {...common("cvc")} aria-label={`Security code, ${code} digits`} autoComplete="cc-csc" placeholder={code === 4 ? "CVC4" : "CVC"} value={card.cvc} onKeyDown={back("expiry")} className={cn(part, "w-10 shrink-0")} onChange={(e) => set({ cvc: e.target.value.replace(/\D/g, "").slice(0, code) })} />
      </div>
      <p id={`${id}-error`} aria-live="polite" className={cn("min-h-4 text-xs", wrong ? "text-danger-wash-ink" : "text-muted")}>{wrong ? words[wrong] : brand ?? ""}</p>
    </div>
  );
}
