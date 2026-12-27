"use client";

import * as React from "react";
import { CheckIcon, ImageIcon, ShoppingBagIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { AspectRatio } from "./aspect-ratio";
import { Button } from "./button";
import { Rating } from "./rating";

export interface ProductColour {
  value: string;
  /** Shown to screen readers and in the hint, such as "Sand". */
  label: string;
  /** Any CSS colour for the swatch, such as "var(--paper-3)" or "oklch(70% 0.05 80)". */
  swatch: string;
}

export interface ProductCardProps {
  name: string;
  /** The price as you want it shown, such as "$48". */
  price: string;
  /** The old price, shown struck through. */
  wasPrice?: string;
  /** A link to the product page. */
  href?: string;
  image?: string;
  imageAlt?: string;
  rating?: number;
  reviewCount?: number;
  colours?: ProductColour[];
  colour?: string;
  onColourChange?: (value: string) => void;
  /** Called with the chosen colour. Leave it out to hide the button. */
  onAdd?: (colour?: string) => void;
  /** Shows the button as added. */
  added?: boolean;
  className?: string;
}

/** A shop product: picture, name, price with an old price, rating, colour choice and an Add to cart button. */
export function ProductCard({ name, price, wasPrice, href, image, imageAlt = "", rating, reviewCount, colours, colour, onColourChange, onAdd, added, className }: ProductCardProps) {
  const [inner, setInner] = React.useState(colours?.[0]?.value);
  const current = colour ?? inner;
  const pick = (v: string) => {
    setInner(v);
    onColourChange?.(v);
  };
  const id = React.useId();
  const chosen = colours?.find((c) => c.value === current);
  return (
    <article className={cn("vx-glass grid content-start gap-4 rounded-panel border border-card-border bg-card p-3 text-ink shadow-card", className)}>
      <AspectRatio ratio={4 / 5} className="overflow-hidden rounded-card bg-paper-2">
        {image ? (
          <img src={image} alt={imageAlt} className="size-full object-cover" />
        ) : (
          <span aria-hidden className="grid size-full place-items-center text-muted [&_svg]:size-8"><ImageIcon /></span>
        )}
      </AspectRatio>
      <div className="grid gap-3 px-1 pb-1">
        <div className="grid gap-1">
          <h3 className="font-semibold">{href ? <a href={href} className="hover:underline focus-visible:outline-2 focus-visible:outline-focus">{name}</a> : name}</h3>
          <p className="flex items-baseline gap-2 tabular-nums">
            <span className="font-semibold">{price}</span>
            {wasPrice && <s className="text-sm text-muted"><span className="sr-only">Was </span>{wasPrice}</s>}
          </p>
          {rating != null && (
            <div className="flex items-center gap-1.5">
              <Rating value={rating} readOnly size="sm" aria-label={`Rated ${rating} out of 5`} />
              {reviewCount != null && <span className="text-xs text-muted">({reviewCount})</span>}
            </div>
          )}
        </div>
        {colours && colours.length > 0 && (
          <fieldset className="grid gap-1.5">
            <legend className="mb-1.5 text-sm text-muted">Colour: <span className="text-ink">{chosen?.label}</span></legend>
            <div className="flex flex-wrap gap-1.5">
              {colours.map((c) => (
                <label key={c.value} className="relative grid size-7 cursor-pointer place-items-center rounded-full border border-rule has-[:checked]:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
                  <input type="radio" name={id} value={c.value} checked={current === c.value} onChange={() => pick(c.value)} className="sr-only" aria-label={c.label} />
                  <span aria-hidden className="size-5 rounded-full border border-rule" style={{ background: c.swatch }} />
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {onAdd && (
          <Button variant={added ? "secondary" : "primary"} onClick={() => onAdd(current)} aria-live="polite">
            {added ? <><CheckIcon /> Added to cart</> : <><ShoppingBagIcon /> Add to cart</>}
          </Button>
        )}
      </div>
    </article>
  );
}
