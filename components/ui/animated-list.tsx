"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface AnimatedListProps extends React.HTMLAttributes<HTMLUListElement> {
  /** One element for each row, each with a steady key. */
  children: React.ReactNode;
  /** Milliseconds for a row to reach its new place. */
  duration?: number;
}

/** A list whose rows glide when something is added, removed or put in another order. */
export function AnimatedList({ children, duration = 350, className, ...props }: AnimatedListProps) {
  const list = React.useRef<HTMLUListElement>(null);
  const tops = React.useRef(new Map<string, number>());
  const ready = React.useRef(false);
  const rows = React.Children.toArray(children) as React.ReactElement[];
  React.useLayoutEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = new Map<string, number>();
    for (const el of list.current!.children as HTMLCollectionOf<HTMLElement>) {
      const key = el.dataset.key!;
      now.set(key, el.offsetTop);
      if (calm || !ready.current) continue;
      const before = tops.current.get(key);
      const options = { duration, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
      if (before === undefined) el.animate([{ opacity: 0, transform: "translateY(-8px) scale(0.98)" }, { opacity: 1, transform: "none" }], options);
      else if (before !== el.offsetTop) el.animate([{ transform: `translateY(${before - el.offsetTop}px)` }, { transform: "none" }], options);
    }
    tops.current = now;
    ready.current = true;
  });
  return (
    <ul ref={list} className={cn("relative grid gap-2", className)} {...props}>
      {rows.map((row, i) => <li key={row.key ?? i} data-key={row.key ?? i}>{row}</li>)}
    </ul>
  );
}
