"use client";

import * as React from "react";
import { GiftIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { IconButton } from "./icon-button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface NewsItem {
  id: string;
  title: string;
  text: string;
  /** As people read it, such as "12 Jan". */
  date: string;
  tag?: string;
  image?: string;
  href?: string;
}

export interface WhatsNewProps {
  /** Newest first. */
  items: NewsItem[];
  /** The newest item this person has seen. Everything above it counts as new. */
  seen?: string;
  /** Called when the list opens, with the id to remember. */
  onSeen?: (id: string) => void;
  title?: string;
  /** Under the list, such as a link to every release. */
  footer?: React.ReactNode;
  className?: string;
}

/** A button in the header with a dot when there is news, and the news behind it. */
export function WhatsNew({ items, seen, onSeen, title = "What is new", footer, className }: WhatsNewProps) {
  const [own, setOwn] = React.useState(seen);
  React.useEffect(() => setOwn(seen), [seen]);
  const [open, setOpen] = React.useState(false);
  const at = items.findIndex((i) => i.id === own);
  const fresh = at < 0 ? items.length : at;
  // The New labels stay while the list is open, and are gone the next time.
  const [shown, setShown] = React.useState(0);
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) { setShown(fresh); if (fresh && items[0]) { setOwn(items[0].id); onSeen?.(items[0].id); } } }}>
      <span className={cn("relative inline-flex", className)}>
        <PopoverTrigger asChild><IconButton label={fresh ? `${title}, ${fresh} new` : title} icon={<GiftIcon />} variant="outline" /></PopoverTrigger>
        {fresh > 0 && <span aria-hidden className="pointer-events-none absolute -end-1 -top-1 size-3 rounded-full border-2 border-paper bg-accent" />}
      </span>
      <PopoverContent aria-label={title} align="end" className="grid w-96 max-w-[calc(100vw-2rem)] gap-0 p-0">
        <h2 className="px-4 pt-4 text-base font-semibold">{title}</h2>
        <ul tabIndex={0} aria-label={title} className="max-h-96 divide-y divide-rule overflow-y-auto px-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
          {items.map((i, n) => (
            <li key={i.id} className="relative grid gap-2 py-4">
              {i.image && <img src={i.image} alt="" loading="lazy" className="aspect-video w-full rounded-card bg-paper-2 object-cover" />}
              <p className="flex items-center gap-2 text-xs text-muted">{n < shown && <Badge variant="accent">New</Badge>}{i.tag && <span>{i.tag}</span>}<span className="ms-auto">{i.date}</span></p>
              <h3 className="text-sm font-semibold">{i.href ? <a href={i.href} className="outline-none after:absolute after:inset-0 after:rounded-input hover:underline focus-visible:after:outline-2 focus-visible:after:outline-focus">{i.title}</a> : i.title}</h3>
              <p className="text-sm text-muted">{i.text}</p>
            </li>
          ))}
          {!items.length && <li className="py-8 text-center text-sm text-muted">No news yet.</li>}
        </ul>
        {footer && <div className="border-t border-rule px-4 py-3 text-sm">{footer}</div>}
      </PopoverContent>
    </Popover>
  );
}
