"use client";

import * as React from "react";
import { ChevronLeftIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface StackPage {
  id: string;
  title: string;
  content: React.ReactNode;
  /** Buttons at the right end of the bar. */
  actions?: React.ReactNode;
}

export interface PageStackProps {
  /** The pages from the first to the one on screen. Add one to go deeper. */
  pages: StackPage[];
  /** Go back: take the last page off. */
  onBack: () => void;
  className?: string;
}

/** Pages that open over each other, as on a phone. Going deeper slides in from the right, going back slides out. */
export function PageStack({ pages, onBack, className }: PageStackProps) {
  const top = pages[pages.length - 1];
  const before = pages[pages.length - 2];
  const depth = React.useRef(pages.length);
  const view = React.useRef<HTMLDivElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);
  const places = React.useRef(new Map<string, number>());
  const id = top?.id;

  React.useLayoutEffect(() => {
    const el = view.current;
    if (!el || !id) return;
    const deeper = pages.length > depth.current;
    const same = pages.length === depth.current;
    depth.current = pages.length;
    // Back returns to where the page was scrolled; a new page starts at the top.
    el.scrollTop = deeper ? 0 : places.current.get(id) ?? 0;
    if (same) return;
    title.current?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.animate([{ transform: `translateX(${(deeper ? 40 : -40) * rtl}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  }, [id, pages.length]);

  if (!top) return null;
  return (
    <section aria-label={top.title} className={cn("vx-glass flex min-h-0 flex-col overflow-hidden rounded-panel border border-card-border bg-card text-ink shadow-card", className)}>
      <header className="grid min-h-14 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-2 border-b border-rule px-2">
        <span className="min-w-0">{before && <Button variant="ghost" size="sm" onClick={onBack} aria-label={`Back to ${before.title}`} className="max-w-full px-2"><ChevronLeftIcon className="rtl:rotate-180" /><span className="truncate">{before.title}</span></Button>}</span>
        <h2 ref={title} tabIndex={-1} className="truncate text-center text-base font-semibold outline-none">{top.title}</h2>
        <span className="flex min-w-0 justify-end">{top.actions}</span>
      </header>
      <div ref={view} onScroll={(e) => places.current.set(top.id, e.currentTarget.scrollTop)} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">{top.content}</div>
    </section>
  );
}
