"use client";

import * as React from "react";
import { MinusIcon, PlusIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export interface TicketTier {
  id: string;
  name: string;
  /** What the ticket includes, in one line. */
  description: string;
  /** Price in the smallest unit, such as cents. 0 shows Free. */
  price: number;
  /** How many are left; 0 is sold out. Shown when 20 or fewer. */
  left?: number;
}

export interface TicketPickerProps {
  tiers: TicketTier[];
  /** Most tickets in one order. */
  max?: number;
  currency?: string;
  onCheckout: (order: { id: string; quantity: number }[]) => void | Promise<unknown>;
  className?: string;
}

/** Ticket types with quantities, what is left and a running total. */
export function TicketPicker({ tiers, max = 8, currency = "USD", onCheckout, className }: TicketPickerProps) {
  const [order, setOrder] = React.useState<Record<string, number>>({});
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const count = Object.values(order).reduce((a, b) => a + b, 0);
  const total = tiers.reduce((n, t) => n + t.price * (order[t.id] ?? 0), 0);
  const money = (minor: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: minor % 100 ? 2 : 0 }).format(minor / 100);
  const set = (t: TicketTier, n: number) => setOrder((o) => ({ ...o, [t.id]: n }));

  const checkout = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onCheckout(tiers.filter((t) => order[t.id]).map((t) => ({ id: t.id, quantity: order[t.id] })));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Tickets" className={cn("vx-glass @container w-full max-w-lg overflow-hidden rounded-panel border border-card-border bg-card text-sm text-ink shadow-card", className)}>
      <ul className="divide-y divide-rule px-6">
        {tiers.map((t) => {
          const n = order[t.id] ?? 0;
          const gone = t.left === 0;
          return (
            <li key={t.id} className="grid items-center gap-x-4 gap-y-3 py-4 @md:grid-cols-[minmax(0,1fr)_auto]">
              <div className={cn("grid min-w-0 gap-1", gone && "opacity-60")}>
                <p className="flex flex-wrap items-center gap-2 font-medium">{t.name}{t.left !== undefined && t.left > 0 && t.left <= 20 && <Badge variant="warning">{t.left} left</Badge>}</p>
                <p className="text-muted">{t.description}</p>
              </div>
              <div className="flex items-center justify-between gap-4">
              <p className={cn("font-medium tabular-nums", gone && "text-muted line-through")}>{t.price ? money(t.price) : "Free"}</p>
              {gone ? <span className="w-28 text-right text-muted">Sold out</span> : (
                <div role="group" aria-label={`${t.name} tickets`} className="flex w-28 items-center justify-between">
                  <IconButton label={`One fewer ${t.name} ticket`} variant="secondary" icon={<MinusIcon />} disabled={n === 0} onClick={() => set(t, n - 1)} />
                  <output aria-live="polite" className="font-medium tabular-nums">{n}</output>
                  <IconButton label={`One more ${t.name} ticket`} variant="secondary" icon={<PlusIcon />} disabled={count >= max || n >= (t.left ?? Infinity)} onClick={() => set(t, n + 1)} />
                </div>
              )}
              </div>
            </li>
          );
        })}
      </ul>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-2 px-6 py-4">
        <p role="status"><span className="block text-lg font-semibold tabular-nums">{total || !count ? money(total) : "Free"}</span><span className="text-muted">{count >= max ? `${max} tickets, the most in one order` : `${count} ${count === 1 ? "ticket" : "tickets"}`}</span></p>
        <Button disabled={!count} loading={busy} onClick={checkout}>Get tickets</Button>
        {failed && <p role="alert" className="w-full text-danger">Those tickets could not be held. Try again.</p>}
      </footer>
    </section>
  );
}
