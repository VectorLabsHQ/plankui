"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/** The rows to draw for a scroll position. */
export function visibleRows(scroll: number, height: number, rowHeight: number, count: number, extra: number) {
  const first = Math.max(0, Math.floor(scroll / rowHeight) - extra);
  return { first, last: Math.min(count - 1, Math.ceil((scroll + height) / rowHeight) + extra) };
}

export interface VirtualListProps<T> {
  items: readonly T[];
  /** Every row has this height, in pixels. */
  rowHeight: number;
  /** Height of the list, in pixels. */
  height: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  itemKey?: (item: T, index: number) => React.Key;
  /** Rows drawn above and below what is in view. */
  extra?: number;
  /** Called once when the last rows come near, to load more. */
  onEndReached?: () => void;
  className?: string;
  "aria-label": string;
}

/** A list of thousands of rows that draws only the ones in view. */
export function VirtualList<T>({ items, rowHeight, height, renderItem, itemKey = (_, i) => i, extra = 6, onEndReached, className, ...rest }: VirtualListProps<T>) {
  const [scroll, setScroll] = React.useState(0);
  const { first, last } = visibleRows(scroll, height, rowHeight, items.length, extra);
  const asked = React.useRef(-1);
  React.useEffect(() => {
    if (!items.length || last < items.length - 1 || asked.current === items.length) return;
    asked.current = items.length;
    onEndReached?.();
  }, [last, items.length, onEndReached]);
  return (
    <div
      role="region"
      aria-label={rest["aria-label"]}
      tabIndex={0}
      onScroll={(e) => setScroll(e.currentTarget.scrollTop)}
      style={{ height }}
      className={cn("w-full overflow-y-auto overscroll-contain rounded-card border border-card-border bg-card text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", className)}
    >
      <ul className="relative" style={{ height: items.length * rowHeight }}>
        {items.slice(first, last + 1).map((item, i) => (
          <li key={itemKey(item, first + i)} aria-setsize={items.length} aria-posinset={first + i + 1} className="absolute inset-x-0 border-b border-rule last:border-b-0" style={{ top: (first + i) * rowHeight, height: rowHeight }}>
            {renderItem(item, first + i)}
          </li>
        ))}
      </ul>
    </div>
  );
}
