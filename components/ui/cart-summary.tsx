"use client";

import * as React from "react";
import { ImageIcon, TrashIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { NumberInput } from "./number-input";

export interface CartItem {
  id: string;
  name: string;
  /** A second line, such as "Sand, size M". */
  detail?: string;
  /** Price of one, as a number. */
  price: number;
  quantity: number;
  image?: string;
}

export interface CartSummaryProps {
  items: CartItem[];
  onQuantityChange?: (id: string, quantity: number) => void;
  onRemove?: (id: string) => void;
  /** Return true when the code is accepted. Leave it out to hide the promo field. */
  onApplyPromo?: (code: string) => boolean;
  /** The discount amount, taken off the subtotal. */
  discount?: number;
  /** Shipping cost. 0 shows "Free"; leave it out to show "At checkout". */
  shipping?: number;
  /** Formats every amount. Defaults to US dollars. */
  format?: (n: number) => string;
  onCheckout?: () => void;
  className?: string;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** A cart: line items with quantity and remove, a promo code field, the totals and a Checkout button. */
export function CartSummary({ items, onQuantityChange, onRemove, onApplyPromo, discount = 0, shipping, format = usd.format, onCheckout, className }: CartSummaryProps) {
  const pid = React.useId();
  const [code, setCode] = React.useState("");
  const [promo, setPromo] = React.useState<"idle" | "applied" | "invalid">("idle");
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const total = Math.max(0, subtotal - discount + (shipping ?? 0));
  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !onApplyPromo) return;
    setPromo(onApplyPromo(code.trim()) ? "applied" : "invalid");
  };
  return (
    <section aria-label="Cart" className={cn("vx-glass grid gap-4 rounded-panel border border-card-border bg-card p-5 text-ink shadow-card", className)}>
      <h3 className="font-semibold">Your cart <span className="font-normal text-muted">({items.reduce((s, i) => s + i.quantity, 0)})</span></h3>
      {items.length === 0 ? (
        <p className="rounded-input bg-paper-2 px-4 py-6 text-center text-sm text-muted">Your cart is empty.</p>
      ) : (
        <ul className="grid divide-y divide-rule">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0">
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-input bg-paper-2 text-muted">
                {i.image ? <img src={i.image} alt="" className="size-full object-cover" /> : <ImageIcon aria-hidden className="size-5" />}
              </span>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate text-sm font-medium">{i.name}</span>
                {i.detail && <span className="truncate text-xs text-muted">{i.detail}</span>}
              </div>
              {onQuantityChange ? (
                <NumberInput className="w-28" min={1} max={99} value={i.quantity} onValueChange={(q) => onQuantityChange(i.id, q)} aria-label={`Quantity of ${i.name}`} />
              ) : (
                <span className="text-sm text-muted tabular-nums">× {i.quantity}</span>
              )}
              <span className="w-20 text-right text-sm font-medium tabular-nums">{format(i.price * i.quantity)}</span>
              {onRemove && <IconButton size="icon-sm" label={`Remove ${i.name}`} icon={<TrashIcon />} onClick={() => onRemove(i.id)} />}
            </li>
          ))}
        </ul>
      )}
      {onApplyPromo && (
        <form onSubmit={apply} className="grid gap-1.5">
          <label htmlFor={pid} className="text-sm font-medium">Promo code</label>
          <div className="flex gap-2">
            <Input
              id={pid}
              value={code}
              onChange={(e) => { setCode(e.target.value); setPromo("idle"); }}
              aria-invalid={promo === "invalid" || undefined}
              aria-describedby={`${pid}-note`}
              autoComplete="off"
            />
            <Button type="submit" variant="secondary" disabled={!code.trim()}>Apply</Button>
          </div>
          <p id={`${pid}-note`} aria-live="polite" className={cn("text-xs", promo === "invalid" ? "text-danger-wash-ink" : "text-muted")}>
            {promo === "invalid" ? "That code is not valid or has expired." : promo === "applied" ? `Code applied: ${format(discount)} off.` : ""}
          </p>
        </form>
      )}
      <dl className="grid gap-1.5 border-t border-rule pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{format(subtotal)}</dd></div>
        {discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="tabular-nums">−{format(discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{shipping == null ? "At checkout" : shipping === 0 ? "Free" : format(shipping)}</dd></div>
        <div className="flex justify-between pt-1.5 text-base font-semibold"><dt>Total</dt><dd aria-live="polite" className="tabular-nums">{format(total)}</dd></div>
      </dl>
      {onCheckout && <Button size="lg" onClick={onCheckout} disabled={items.length === 0}>Checkout</Button>}
    </section>
  );
}
