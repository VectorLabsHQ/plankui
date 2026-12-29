"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface OverflowListProps<T> {
  items: T[];
  itemKey: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  /** What stands in for the items that do not fit. Defaults to a "+3" button that opens them. */
  renderOverflow?: (hidden: T[]) => React.ReactNode;
  /** Never show fewer than this many. */
  min?: number;
  /** Space between items, in pixels. */
  gap?: number;
  /** Name of the list for screen readers. */
  label?: string;
  className?: string;
}

/** How many of `widths` fit in `room`, leaving space for the counter when some do not. */
export function countThatFit(widths: number[], room: number, gap: number, more: number) {
  const total = widths.reduce((n, w) => n + w, 0) + gap * Math.max(0, widths.length - 1);
  if (total <= room) return widths.length;
  let used = more, n = 0;
  while (n < widths.length && used + widths[n] + gap <= room) used += widths[n++] + gap;
  return n;
}

const useLayout = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** One line of items. The ones that do not fit move into a menu, and come back when there is room. */
export function OverflowList<T>({ items, itemKey, renderItem, renderOverflow, min = 0, gap = 8, label, className }: OverflowListProps<T>) {
  const ruler = React.useRef<HTMLDivElement>(null);
  const [fit, setFit] = React.useState(items.length);

  useLayout(() => {
    const el = ruler.current!;
    const measure = () => {
      const all = [...el.children].map((c) => Math.ceil(c.getBoundingClientRect().width));
      const more = all.pop() ?? 0;
      setFit(Math.max(min, countThatFit(all, el.parentElement!.clientWidth, gap, more)));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el.parentElement!);
    // Fonts and pictures change the width of an item after the first draw.
    for (const c of el.children) watch.observe(c);
    return () => watch.disconnect();
  }, [items, min, gap]);

  const hidden = items.slice(fit);
  const counter = (list: T[]) => renderOverflow?.(list) ?? (
    <Popover>
      <PopoverTrigger asChild><Button size="sm" variant="secondary" aria-label={`${list.length} more`} className="tabular-nums">+{list.length}</Button></PopoverTrigger>
      <PopoverContent align="end" className="flex w-auto max-w-72 flex-wrap gap-2 p-3">{list.map((i) => <React.Fragment key={itemKey(i)}>{renderItem(i)}</React.Fragment>)}</PopoverContent>
    </Popover>
  );

  return (
    <div className={cn("relative w-full min-w-0", className)}>
      {/* An unseen copy with every item, to measure. */}
      <div ref={ruler} aria-hidden inert className="pointer-events-none invisible absolute left-0 top-0 flex h-0 overflow-hidden">
        {items.map((i) => <div key={itemKey(i)} className="shrink-0">{renderItem(i)}</div>)}
        <div className="shrink-0">{counter(items)}</div>
      </div>
      <ul aria-label={label} className="flex items-center" style={{ gap }}>
        {items.slice(0, fit).map((i) => <li key={itemKey(i)} className="shrink-0">{renderItem(i)}</li>)}
        {hidden.length > 0 && <li className="shrink-0">{counter(hidden)}</li>}
      </ul>
    </div>
  );
}
