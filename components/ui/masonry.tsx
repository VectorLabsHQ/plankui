"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/** Puts each height into the shortest column. Exported so you can test it or use it on its own. */
export function masonryLayout(heights: number[], columns: number, gap: number) {
  const ends = Array.from({ length: columns }, () => 0);
  const spots = heights.map((h) => {
    const column = ends.indexOf(Math.min(...ends));
    const top = ends[column];
    ends[column] += h + gap;
    return { column, top };
  });
  return { spots, height: Math.max(0, Math.max(...ends) - gap) };
}

export interface MasonryProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Narrowest a column may be, in pixels. */
  minWidth?: number;
  /** Pixels between items. */
  gap?: number;
  children: React.ReactNode;
}

/** Items of different heights, packed without holes. They keep their order for the keyboard and screen readers. */
export function Masonry({ minWidth = 240, gap = 16, children, className, style, ...props }: MasonryProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const [plan, setPlan] = React.useState<{ columns: number; spots: { column: number; top: number }[]; height: number } | null>(null);
  const items = React.Children.toArray(children);
  React.useLayoutEffect(() => {
    const el = box.current!;
    const read = () => {
      const columns = Math.max(1, Math.floor((el.clientWidth + gap) / (minWidth + gap)));
      const next = { columns, ...masonryLayout([...el.children].map((c) => (c as HTMLElement).offsetHeight), columns, gap) };
      setPlan((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    // Pictures change their height when they arrive, so every item is watched.
    const watch = new ResizeObserver(read);
    watch.observe(el);
    for (const c of el.children) watch.observe(c);
    read();
    return () => watch.disconnect();
  }, [items.length, minWidth, gap]);
  const n = plan?.columns ?? 1;
  const width = `(100% - ${(n - 1) * gap}px) / ${n}`;
  return (
    <div ref={box} className={cn("relative w-full", !plan && "grid", className)} style={{ gap, height: plan?.height, ...style }} {...props}>
      {items.map((child, i) => {
        const spot = plan?.spots[i];
        return <div key={(child as React.ReactElement).key ?? i} className={cn("min-w-0", plan && "absolute")} style={plan ? { width: `calc(${width})`, top: spot?.top ?? 0, insetInlineStart: `calc((${width} + ${gap}px) * ${spot?.column ?? 0})`, visibility: spot ? undefined : "hidden" } : undefined}>{child}</div>;
      })}
    </div>
  );
}
