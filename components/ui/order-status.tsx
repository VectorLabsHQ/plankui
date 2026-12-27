import * as React from "react";
import { CheckIcon, LifeBuoyIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { CopyButton } from "./copy-button";

export type OrderStep = "placed" | "packed" | "shipped" | "out" | "delivered";

export interface OrderStatusProps {
  /** Order number as you want it shown, such as "#10482". */
  order: string;
  /** The step the order has reached. */
  step: OrderStep;
  /** When each step happened, shown under its name, such as { placed: "2 Dec, 09:14" }. */
  times?: Partial<Record<OrderStep, string>>;
  trackingNumber?: string;
  /** The carrier's name, shown before the tracking number. */
  carrier?: string;
  /** Delivery estimate as you want it shown, such as "Thursday 5 December". */
  estimate?: string;
  /** Where Get help goes. Leave it out to hide the link. */
  helpHref?: string;
  className?: string;
}

const STEPS: { id: OrderStep; label: string }[] = [
  { id: "placed", label: "Placed" },
  { id: "packed", label: "Packed" },
  { id: "shipped", label: "Shipped" },
  { id: "out", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
];

/** Where an order is: five steps from placed to delivered, the tracking number to copy, the delivery estimate and a help link. */
export function OrderStatus({ order, step, times, trackingNumber, carrier, estimate, helpHref, className }: OrderStatusProps) {
  const at = STEPS.findIndex((s) => s.id === step);
  return (
    <section aria-label={`Order ${order}`} className={cn("@container vx-glass grid gap-6 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h3 className="font-semibold">Order {order}</h3>
          <p className="text-sm text-muted">{step === "delivered" ? "Delivered." : estimate ? <>Arrives <span className="text-ink">{estimate}</span></> : "On its way."}</p>
        </div>
        {helpHref && (
          <a href={helpHref} className="inline-flex items-center gap-2 rounded-input text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-focus">
            <LifeBuoyIcon className="size-4" /> Get help
          </a>
        )}
      </div>
      <ol className="grid gap-3 @lg:grid-cols-5 @lg:gap-2">
        {STEPS.map((s, i) => {
          const done = i < at || step === "delivered";
          const current = i === at;
          return (
            <li key={s.id} aria-current={current ? "step" : undefined} className="flex items-center gap-3 @lg:grid @lg:content-start @lg:justify-items-start @lg:gap-2">
              <span className="flex items-center gap-2 @lg:w-full">
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border text-xs font-semibold tabular-nums [&_svg]:size-3.5",
                    done ? "border-transparent bg-accent text-accent-ink" : current ? "border-accent text-accent" : "border-rule-2 text-muted",
                  )}
                >
                  {done ? <CheckIcon aria-hidden /> : i + 1}
                </span>
                {i < STEPS.length - 1 && <span aria-hidden className={cn("hidden h-0.5 flex-1 rounded-full @lg:block", i < at ? "bg-accent" : "bg-rule")} />}
              </span>
              <span className="grid gap-1">
                <span className={cn("text-sm", current ? "font-semibold" : done ? "font-medium" : "text-muted")}>
                  {s.label}
                  <span className="sr-only">{done ? ", done" : current ? ", current step" : ", not yet"}</span>
                </span>
                {times?.[s.id] && <span className="text-xs text-muted">{times[s.id]}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      {trackingNumber && (
        <div className="flex flex-wrap items-center gap-3 rounded-input bg-paper-2 px-3 py-3">
          <div className="grid min-w-0 flex-1 gap-1">
            <span className="text-xs text-muted">{carrier ? `${carrier} tracking number` : "Tracking number"}</span>
            <code className="truncate font-mono text-sm">{trackingNumber}</code>
          </div>
          <CopyButton value={trackingNumber} label="Copy" />
        </div>
      )}
    </section>
  );
}
