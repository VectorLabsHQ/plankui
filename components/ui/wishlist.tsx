"use client";

import * as React from "react";
import { HeartIcon, PackageIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export interface WishlistItem {
  id: string;
  name: string;
  detail?: string;
  price: number;
  /** The price when it was saved. A lower price now is pointed out. */
  savedAt?: number;
  image?: string;
  href?: string;
  stock?: "in" | "low" | "out";
}

export interface WishlistProps {
  items: WishlistItem[];
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  /** For things that are sold out. Leave it out to hide the button. */
  onNotify?: (id: string) => void;
  format?: (n: number) => string;
  /** Shown when nothing is saved, such as a link to the shop. */
  emptyAction?: React.ReactNode;
  className?: string;
}

/** Things people saved for later, with price drops and stock. */
export function Wishlist({ items, onAdd, onRemove, onNotify, format = (n) => `$${n.toFixed(2)}`, emptyAction, className }: WishlistProps) {
  const [asked, setAsked] = React.useState<string[]>([]);
  if (!items.length) return (
    <section className={cn("grid w-full justify-items-center gap-4 rounded-panel border border-dashed border-rule-2 p-8 text-center", className)}>
      <HeartIcon aria-hidden className="size-6 text-muted" />
      <p className="max-w-xs text-sm text-muted">Nothing saved yet. Press the heart on anything you like and it waits here.</p>
      {emptyAction}
    </section>
  );
  return (
    <ul className={cn("@container w-full divide-y divide-rule text-ink", className)}>
      {items.map((i) => {
        const drop = i.savedAt !== undefined && i.savedAt > i.price ? i.savedAt - i.price : 0;
        const out = i.stock === "out";
        return (
          <li key={i.id} className="flex flex-wrap items-center gap-4 py-4">
            <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-card bg-inset text-muted">{i.image ? <img src={i.image} alt="" loading="lazy" className={cn("size-full object-cover", out && "opacity-50")} /> : <PackageIcon aria-hidden className="size-6" />}</span>
            <div className="grid min-w-32 flex-1 gap-1 text-sm">
              <p className="font-medium">{i.href ? <a href={i.href} className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-focus">{i.name}</a> : i.name}</p>
              {i.detail && <p className="text-muted">{i.detail}</p>}
              <p className="flex flex-wrap items-center gap-2 tabular-nums"><span className="font-medium">{format(i.price)}</span>{drop > 0 && <Badge variant="success">{format(drop)} less than when you saved it</Badge>}{i.stock === "low" && <Badge variant="warning">Almost gone</Badge>}{out && <Badge variant="neutral">Sold out</Badge>}</p>
            </div>
            <div className="ms-auto flex items-center gap-1">
              {out ? onNotify && <Button size="sm" variant="outline" disabled={asked.includes(i.id)} onClick={() => { setAsked([...asked, i.id]); onNotify(i.id); }}>{asked.includes(i.id) ? "We will write to you" : "Tell me when it is back"}</Button> : <Button size="sm" variant="secondary" onClick={() => onAdd(i.id)}>Add to cart</Button>}
              <IconButton label={`Take ${i.name} off the list`} icon={<XIcon />} size="icon-sm" onClick={() => onRemove(i.id)} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
