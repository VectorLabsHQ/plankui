"use client";

import * as React from "react";
import { ExternalLinkIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface Source {
  title: string;
  href: string;
  /** A sentence or two from the page. */
  snippet?: React.ReactNode;
}

export interface SourcesListProps {
  /** In the order the answer cites them, so the numbers match its Citation marks. */
  sources: Source[];
  /** How many to show before a Show all button. */
  limit?: number;
  title?: string;
  className?: string;
}

const host = (href: string) => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
};

/** Where an answer came from: numbered links with the site and a short excerpt. */
export function SourcesList({ sources, limit = 3, title = "Sources", className }: SourcesListProps) {
  const [all, setAll] = React.useState(false);
  const id = React.useId();
  const list = all ? sources : sources.slice(0, limit);
  return (
    <section aria-labelledby={id} className={cn("grid w-full max-w-md gap-2 text-ink", className)}>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h3 id={id} className="text-sm font-semibold">{title} <span className="font-normal tabular-nums text-muted">{sources.length}</span></h3>
        {sources.length > limit && <Button size="xs" variant="ghost" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : "Show all"}</Button>}
      </div>
      <ol className="grid gap-1.5">
        {list.map((s, i) => (
          <li key={`${i}-${s.href}`}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="vx-glass flex items-start gap-3 rounded-card border border-card-border bg-card p-3 text-ink no-underline shadow-card hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-focus">
              <span className="grid h-5 min-w-5 place-items-center rounded-pill bg-paper-3 px-1 text-xs font-semibold tabular-nums text-ink-2">{i + 1}</span>
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate text-sm font-medium">{s.title}</span>
                <span className="truncate text-xs text-muted">{host(s.href)}</span>
                {s.snippet && <span className="mt-0.5 line-clamp-2 text-[13px] text-ink-2">{s.snippet}</span>}
              </span>
              <ExternalLinkIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-muted" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
