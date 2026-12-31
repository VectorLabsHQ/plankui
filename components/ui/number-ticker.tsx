import { cn } from "@/lib/cn";

export interface NumberTickerProps {
  value: number;
  /** Such as currency or a fixed number of decimals. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Read out each new value. Only for numbers that change now and then. */
  announce?: boolean;
  className?: string;
}

/** A number whose digits roll to their new place, like a meter. For prices and counters that change while people watch. */
export function NumberTicker({ value, format, locale, announce, className }: NumberTickerProps) {
  const text = new Intl.NumberFormat(locale, { numberingSystem: "latn", ...format }).format(value);
  const chars = [...text];
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only" aria-live={announce ? "polite" : undefined} aria-atomic>{text}</span>
      <span aria-hidden dir="ltr" className="inline-flex leading-tight">
        {chars.map((c, i) => {
          // Counted from the right, so the ones stay the ones when the number gets longer.
          const key = chars.length - i;
          if (!/\d/.test(c)) return <span key={`${key}${c}`} className="whitespace-pre">{c}</span>;
          return (
            <span key={key} className="relative inline-block overflow-hidden">
              <span className="invisible">0</span>
              <span className="absolute inset-x-0 top-0 grid transition-transform duration-[var(--dur-spring)] ease-[var(--spring)] motion-reduce:transition-none" style={{ transform: `translateY(${Number(c) * -10}%)` }}>
                {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
