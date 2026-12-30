import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";

/**
 * A card that works as one big link or button. Put a ClickableCardLink around the title: it covers the whole card.
 * Anything that needs a click of its own goes inside ClickableCardActions, which sits above the cover.
 */
export function ClickableCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <Card
      className={cn(
        "relative transition-[border-color,box-shadow,translate] duration-[var(--dur-micro)]",
        "has-[[data-card-link]:hover]:border-rule-2 has-[[data-card-link]:hover]:shadow-pop has-[[data-card-link]:active]:translate-y-px",
        "has-[[data-card-link]:focus-visible]:outline-2 has-[[data-card-link]:focus-visible]:outline-offset-2 has-[[data-card-link]:focus-visible]:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

export type ClickableCardLinkProps =
  | (React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined });

/** The card's one link or button. Screen readers hear its text, so make that the title and not "Read more". */
export function ClickableCardLink({ className, ...props }: ClickableCardLinkProps) {
  const cls = cn("text-start outline-none after:absolute after:inset-0 after:rounded-panel after:content-['']", className);
  if (props.href !== undefined) return <a data-card-link="" className={cls} {...props} />;
  return <button type="button" data-card-link="" className={cls} {...props} />;
}

/** Buttons and links that keep their own click. */
export function ClickableCardActions({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("relative z-10 flex w-fit items-center gap-2", className)} {...props} />;
}
