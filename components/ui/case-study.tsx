"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface CaseStudyProps {
  /** The customer. */
  customer: string;
  logo?: React.ReactNode;
  /** What changed for them, in one line. */
  title: React.ReactNode;
  image?: { src: string; alt: string };
  /** Short facts, such as the field, the size and the place. */
  facts?: { label: string; value: React.ReactNode }[];
  /** Numbers the customer gave you, with how each was measured. */
  results?: { value: string; label: string }[];
  /** The story in parts, such as "The problem", "What we did" and "Now". */
  parts: { title: string; text: React.ReactNode }[];
  quote?: { text: string; name: string; role: string };
  /** At the end, such as a button to talk to you. */
  action?: React.ReactNode;
  className?: string;
}

/** One customer's story: what changed, the numbers, how it went and what they say about it. */
export function CaseStudy({ customer, logo, title, image, facts = [], results = [], parts, quote, action, className }: CaseStudyProps) {
  const id = React.useId();
  return (
    <article aria-labelledby={id} className={cn("@container grid w-full gap-12 text-ink", className)}>
      <header className="grid gap-8">
        <div className="grid max-w-3xl gap-4">
          {logo ? <div className="[&_svg]:h-6 [&_svg]:w-auto"><span aria-hidden>{logo}</span><span className="sr-only">{customer}</span></div> : <p className="font-semibold">{customer}</p>}
          <h1 id={id} className="text-balance font-display text-[clamp(1.875rem,3vw+1rem,3rem)] font-semibold leading-tight tracking-tight">{title}</h1>
        </div>
        {image && <img src={image.src} alt={image.alt} className="aspect-video w-full rounded-panel bg-paper-2 object-cover" />}
      </header>
      {results.length > 0 && (
        <dl className="grid gap-6 border-y border-rule py-8 @xl:auto-cols-fr @xl:grid-flow-col">
          {results.map((r) => <div key={r.label} className="flex flex-col-reverse justify-end gap-1"><dt className="text-sm text-muted">{r.label}</dt><dd className="font-display text-4xl font-semibold tabular-nums tracking-tight">{r.value}</dd></div>)}
        </dl>
      )}
      <div className="grid gap-12 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="grid max-w-prose content-start gap-8">
          {parts.map((p) => <section key={p.title} className="grid gap-3"><h2 className="text-xl font-semibold tracking-tight">{p.title}</h2><div className="grid gap-4 text-pretty text-ink-2">{typeof p.text === "string" ? <p>{p.text}</p> : p.text}</div></section>)}
          {quote && <figure className="grid gap-4 border-s-2 border-accent ps-6"><blockquote className="text-pretty text-xl font-medium leading-snug tracking-tight">“{quote.text}”</blockquote><figcaption className="text-sm text-muted"><span className="font-medium text-ink">{quote.name}</span>, {quote.role}</figcaption></figure>}
          {action}
        </div>
        {facts.length > 0 && <dl className="grid content-start gap-4 text-sm @3xl:order-none">{facts.map((f) => <div key={f.label} className="grid gap-1 border-t border-rule pt-3"><dt className="text-muted">{f.label}</dt><dd className="font-medium">{f.value}</dd></div>)}</dl>}
      </div>
    </article>
  );
}
