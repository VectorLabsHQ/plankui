"use client";

import * as React from "react";
import { ArrowRightIcon, ThumbsDownIcon, ThumbsUpIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Textarea } from "./textarea";

export interface HelpArticleProps {
  title: string;
  /** One or two sentences with the short answer. */
  summary?: React.ReactNode;
  /** Such as "Billing". */
  topic?: React.ReactNode;
  /** As people read it, such as "3 January 2027". */
  updated?: string;
  /** The text itself: paragraphs, lists, h2 and h3. */
  children: React.ReactNode;
  related?: { title: string; href: string }[];
  /** Called with the vote, then again with a note if they leave one. */
  onVote?: (helped: boolean, note?: string) => void;
  /** Shown to people it did not help, such as a link to support. */
  contact?: React.ReactNode;
  className?: string;
}

/** One page of help: the short answer, the steps, whether it helped, and where to go next. */
export function HelpArticle({ title, summary, topic, updated, children, related = [], onVote, contact, className }: HelpArticleProps) {
  const [vote, setVote] = React.useState<boolean | null>(null);
  const [note, setNote] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const id = React.useId();
  const said = (v: boolean) => { setVote(v); setSent(false); onVote?.(v); };
  return (
    <article aria-labelledby={id} className={cn("grid w-full max-w-prose gap-8 text-ink", className)}>
      <header className="grid gap-3">
        {topic && <p className="text-sm text-muted">{topic}</p>}
        <h1 id={id} className="text-balance text-3xl font-semibold tracking-tight">{title}</h1>
        {summary && <p className="text-pretty text-lg text-ink-2">{summary}</p>}
        {updated && <p className="text-sm text-muted">Checked on {updated}</p>}
      </header>
      <div className="grid gap-4 text-ink-2 [&_a]:font-medium [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink [&_h3]:mt-2 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:ps-1 [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-2 [&_ol]:ps-6 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:ps-6">{children}</div>
      <section aria-label="Was this helpful?" className="grid gap-4 rounded-card bg-paper-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <p className="me-auto text-sm font-medium">Did this answer your question?</p>
          <Button size="sm" variant={vote === true ? "primary" : "outline"} aria-pressed={vote === true} onClick={() => said(true)}><ThumbsUpIcon /> Yes</Button>
          <Button size="sm" variant={vote === false ? "primary" : "outline"} aria-pressed={vote === false} onClick={() => said(false)}><ThumbsDownIcon /> No</Button>
        </div>
        {vote === false && !sent && (
          <form className="vx-fade-up grid gap-3" onSubmit={(e) => { e.preventDefault(); onVote?.(false, note.trim()); setSent(true); setNote(""); }}>
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} aria-label="What was missing?" placeholder="What was missing?" />
            <div className="flex flex-wrap items-center gap-3"><Button type="submit" size="sm" disabled={!note.trim()}>Send</Button>{contact && <div className="text-sm text-muted">{contact}</div>}</div>
          </form>
        )}
        <p role="status" className={cn("text-sm text-muted", vote === null || (vote === false && !sent) ? "sr-only" : "")}>{vote === true ? "Good to hear." : sent ? "Thank you. We will use it to fix this page." : ""}</p>
      </section>
      {related.length > 0 && (
        <nav aria-label="Related articles" className="grid gap-2">
          <h2 className="text-sm font-semibold">Read next</h2>
          <ul className="divide-y divide-rule border-y border-rule">{related.map((r) => <li key={r.href}><a href={r.href} className="flex items-center justify-between gap-4 rounded-sm py-3 text-sm font-medium text-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-focus">{r.title}<ArrowRightIcon aria-hidden className="size-4 shrink-0 text-muted rtl:rotate-180" /></a></li>)}</ul>
        </nav>
      )}
    </article>
  );
}
