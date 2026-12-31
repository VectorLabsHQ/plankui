"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface PressMention {
  /** The paper, site or show. */
  source: string;
  /** Their logo. The name shows in words without one. */
  logo?: React.ReactNode;
  /** Their exact words, without quotation marks. */
  quote: string;
  href?: string;
  /** As people read it, such as "May 2027". */
  date?: string;
}

export interface PressStripProps {
  title?: React.ReactNode;
  mentions: PressMention[];
  className?: string;
}

/** What papers and shows wrote about you: their words large, their name small, and a link to check. */
export function PressStrip({ title = "In the press", mentions, className }: PressStripProps) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={cn("@container grid w-full gap-6 text-ink", className)}>
      <h2 id={id} className="text-sm font-medium text-muted">{title}</h2>
      <ul className="grid gap-8 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:gap-0 @2xl:divide-x @2xl:divide-rule">
        {mentions.map((m) => (
          <li key={`${m.source}${m.quote}`} className="@2xl:px-8 @2xl:first:ps-0 @2xl:last:pe-0">
            <figure className="flex h-full flex-col gap-6">
              <blockquote cite={m.href} className="text-pretty text-lg font-medium leading-snug tracking-tight">“{m.quote}”</blockquote>
              <figcaption className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                {m.logo ? <><span aria-hidden className="text-ink [&_svg]:h-5 [&_svg]:w-auto">{m.logo}</span><span className="sr-only">{m.source}</span></> : <cite className="font-semibold not-italic text-ink">{m.source}</cite>}
                {m.date}
                {m.href && <a href={m.href} className="ms-auto rounded-sm font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Read it<span className="sr-only"> in {m.source}</span></a>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
