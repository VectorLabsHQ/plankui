"use client";

import * as React from "react";
import { ChevronDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { SearchField } from "./search-field";

export interface PastOrder {
  id: string;
  /** An ISO date. */
  date: string;
  status: "open" | "sent" | "delivered" | "returned" | "cancelled";
  items: { name: string; quantity: number; price: number }[];
  /** Everything paid, with delivery. */
  total: number;
}

const tone = { open: "warning", sent: "accent", delivered: "success", returned: "neutral", cancelled: "neutral" } as const;
const words = { open: "Being packed", sent: "On its way", delivered: "Delivered", returned: "Returned", cancelled: "Cancelled" };

export interface OrderHistoryProps {
  orders: PastOrder[];
  format?: (n: number) => string;
  /** Leave any of these out to hide its button. */
  onTrack?: (id: string) => void;
  onReorder?: (id: string) => void;
  onInvoice?: (id: string) => void;
  locale?: string;
  className?: string;
}

/** Past orders people can search and open, to track, buy again or get an invoice. */
export function OrderHistory({ orders, format = (n) => `$${n.toFixed(2)}`, onTrack, onReorder, onInvoice, locale, className }: OrderHistoryProps) {
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(orders[0]?.id ?? null);
  const id = React.useId();
  const t = q.trim().toLowerCase();
  const list = orders.filter((o) => !t || o.id.toLowerCase().includes(t) || o.items.some((i) => i.name.toLowerCase().includes(t)));
  return (
    <section className={cn("vx-glass grid w-full gap-4 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Your orders</h2>
        {orders.length > 3 && <SearchField value={q} onValueChange={setQ} aria-label="Search orders" placeholder="Order or product" className="w-full max-w-60" />}
      </div>
      {!list.length && <p role="status" className="py-6 text-center text-sm text-muted">{orders.length ? "No order matches that." : "Your orders show up here once you buy something."}</p>}
      <ul className="divide-y divide-rule">
        {list.map((o) => {
          const on = open === o.id;
          const n = o.items.reduce((a, i) => a + i.quantity, 0);
          return (
            <li key={o.id}>
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`${id}-${o.id}`} onClick={() => setOpen(on ? null : o.id)} className="flex w-full items-center gap-3 rounded-input py-3 text-start text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="grid min-w-32 flex-1 gap-1"><span className="font-medium">Order {o.id}</span><span className="text-muted">{new Date(`${o.date.slice(0, 10)}T00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}, {n} {n === 1 ? "item" : "items"}</span></span>
                  <Badge variant={tone[o.status]}>{words[o.status]}</Badge>
                  <span className="w-20 text-end font-medium tabular-nums">{format(o.total)}</span>
                  </span>
                  <ChevronDownIcon aria-hidden className={cn("size-4 shrink-0 text-muted transition-transform duration-[var(--dur-short)]", on && "rotate-180")} />
                </button>
              </h3>
              <div id={`${id}-${o.id}`} hidden={!on} className="pb-4">
                <ul className="grid gap-2 rounded-card bg-inset p-4 text-sm">{o.items.map((i) => <li key={i.name} className="flex justify-between gap-4"><span>{i.quantity > 1 && <span className="tabular-nums text-muted">{i.quantity} × </span>}{i.name}</span><span className="tabular-nums">{format(i.price * i.quantity)}</span></li>)}</ul>
                <div className="flex flex-wrap gap-2 pt-3 empty:hidden">
                  {onTrack && o.status === "sent" && <Button size="sm" onClick={() => onTrack(o.id)}>Track parcel</Button>}
                  {onReorder && <Button size="sm" variant="secondary" onClick={() => onReorder(o.id)}>Buy again</Button>}
                  {onInvoice && o.status !== "cancelled" && <Button size="sm" variant="ghost" onClick={() => onInvoice(o.id)}>Get invoice</Button>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
