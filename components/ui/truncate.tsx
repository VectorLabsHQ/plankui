"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Tooltip } from "./tooltip";

export interface TruncateProps {
  children: string;
  /** Lines to show before it is cut. */
  lines?: number;
  /** Cut the middle and keep this many characters of the end, for file names and ids. One line only. */
  keepEnd?: number;
  className?: string;
}

/** Cuts long text and shows all of it on hover or focus, but only when something is missing. Needs a TooltipProvider around your app. */
export function Truncate({ children, lines = 1, keepEnd = 0, className }: TruncateProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [cut, setCut] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current!;
    const read = () => setCut(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    const watch = new ResizeObserver(read);
    watch.observe(el);
    read();
    return () => watch.disconnect();
  }, [children, lines, keepEnd, cut]);
  const end = keepEnd && children.length > keepEnd ? children.slice(-keepEnd) : "";
  const text = (
    <span tabIndex={cut ? 0 : undefined} className={cn("flex min-w-0 max-w-full rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", className)}>
      {end && <span className="sr-only">{children}</span>}
      <span ref={ref} aria-hidden={!!end || undefined} className={cn("min-w-0", lines === 1 || end ? "truncate" : "overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [overflow-wrap:anywhere]")} style={lines > 1 && !end ? { WebkitLineClamp: lines } : undefined}>{end ? children.slice(0, -keepEnd) : children}</span>
      {end && <span aria-hidden className="shrink-0 whitespace-pre">{end}</span>}
    </span>
  );
  return cut ? <Tooltip content={children} className="max-w-80 [overflow-wrap:anywhere]">{text}</Tooltip> : text;
}
