"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface ReadMoreProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lines shown while closed. */
  lines?: number;
  moreLabel?: string;
  lessLabel?: string;
  /** Start open. */
  defaultOpen?: boolean;
}

/**
 * Long text clamped to a few lines with a Read more button. The button only shows when the text is
 * actually cut off, and it rechecks when the width changes.
 */
export function ReadMore({ lines = 3, moreLabel = "Read more", lessLabel = "Show less", defaultOpen = false, className, children, ...props }: ReadMoreProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [cut, setCut] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId();

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (open) return;
      setCut(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, lines, children]);

  return (
    <div className={cn("grid justify-items-start gap-1.5", className)} {...props}>
      <div
        id={id}
        ref={ref}
        className="text-sm leading-relaxed text-ink-2"
        style={open ? undefined : { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflow: "hidden" }}
      >
        {children}
      </div>
      {(cut || open) && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="rounded-input text-sm font-medium text-accent-wash-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {open ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  );
}
