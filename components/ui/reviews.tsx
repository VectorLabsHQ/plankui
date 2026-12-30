"use client";

import * as React from "react";
import { CheckIcon, ThumbsUpIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { NativeSelect } from "./native-select";
import { Rating } from "./rating";

export interface Review {
  id: string;
  name: string;
  rating: number;
  title?: string;
  text: string;
  /** An ISO date. */
  date: string;
  /** Bought it from you. */
  verified?: boolean;
  helpful?: number;
}

/** The average, and how many gave each number of stars, from 5 down to 1. */
export function reviewTotals(reviews: Review[]) {
  const count = [5, 4, 3, 2, 1].map((n) => reviews.filter((r) => Math.round(r.rating) === n).length);
  return { count, average: reviews.length ? Math.round((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) * 10) / 10 : 0 };
}

export interface ReviewsProps {
  reviews: Review[];
  /** Opens your form. Leave it out to hide the button. */
  onWrite?: () => void;
  onHelpful?: (id: string, helpful: boolean) => void;
  /** How many show before "Show more". */
  pageSize?: number;
  locale?: string;
  className?: string;
}

/** What people thought: the average, a bar for each number of stars that also filters, and the reviews. */
export function Reviews({ reviews, onWrite, onHelpful, pageSize = 3, locale, className }: ReviewsProps) {
  const [stars, setStars] = React.useState<number | null>(null);
  const [sort, setSort] = React.useState("helpful");
  const [shown, setShown] = React.useState(pageSize);
  const [mine, setMine] = React.useState<string[]>([]);
  const { average, count } = reviewTotals(reviews);
  const list = reviews.filter((r) => stars === null || Math.round(r.rating) === stars).sort((a, b) => (sort === "new" ? b.date.localeCompare(a.date) : sort === "low" ? a.rating - b.rating : (b.helpful ?? 0) - (a.helpful ?? 0)));
  if (!reviews.length) return (
    <section className={cn("grid w-full justify-items-center gap-4 rounded-panel border border-dashed border-rule-2 p-8 text-center", className)}>
      <p className="text-sm text-muted">No reviews yet.</p>
      {onWrite && <Button size="sm" onClick={onWrite}>Write the first one</Button>}
    </section>
  );
  return (
    <section aria-label="Reviews" className={cn("@container w-full text-ink", className)}>
      <div className="grid gap-8 @2xl:grid-cols-[240px_minmax(0,1fr)]">
        <div className="grid content-start gap-4">
          <div className="grid gap-1">
            <p className="font-display text-4xl font-semibold tabular-nums tracking-tight">{average}</p>
            <Rating value={average} readOnly size="sm" aria-label={`${average} out of 5`} />
            <p className="text-sm text-muted">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
          </div>
          <div role="group" aria-label="Show only" className="grid gap-1">
            {count.map((n, i) => (
              <button key={i} type="button" aria-pressed={stars === 5 - i} disabled={!n} aria-label={`${5 - i} stars, ${n} ${n === 1 ? "review" : "reviews"}`} onClick={() => { setStars(stars === 5 - i ? null : 5 - i); setShown(pageSize); }} className="grid h-8 grid-cols-[48px_minmax(0,1fr)_24px] items-center gap-2 rounded-input px-2 text-start text-xs tabular-nums text-muted hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-50 disabled:hover:bg-transparent aria-pressed:bg-paper-3 aria-pressed:text-ink">
                <span>{5 - i} {i === 4 ? "star" : "stars"}</span>
                <span className="h-2 overflow-hidden rounded-full bg-paper-3"><span className="block h-full rounded-full bg-warning" style={{ width: `${(n / reviews.length) * 100}%` }} /></span>
                <span className="text-end">{n}</span>
              </button>
            ))}
          </div>
          {onWrite && <Button variant="outline" onClick={onWrite}>Write a review</Button>}
        </div>
        <div className="grid content-start gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm text-muted">{stars === null ? "All reviews" : `${list.length} with ${stars} ${stars === 1 ? "star" : "stars"}`}{stars !== null && <Button size="sm" variant="link" onClick={() => setStars(null)}>Show all</Button>}</p>
            <NativeSelect size="sm" aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value)}><option value="helpful">Most helpful</option><option value="new">Newest</option><option value="low">Lowest first</option></NativeSelect>
          </div>
          <ul className="divide-y divide-rule border-t border-rule">
            {list.slice(0, shown).map((r) => {
              const on = mine.includes(r.id);
              return (
                <li key={r.id} className="grid gap-2 py-4">
                  <Rating value={r.rating} readOnly size="sm" aria-label={`${r.rating} out of 5`} />
                  {r.title && <h3 className="font-semibold">{r.title}</h3>}
                  <p className="text-pretty text-sm text-ink-2">{r.text}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="font-medium text-ink">{r.name}</span>
                    {r.verified && <span className="flex items-center gap-1"><CheckIcon aria-hidden className="size-3 text-success" /> Bought it here</span>}
                    <time dateTime={r.date}>{new Date(`${r.date.slice(0, 10)}T00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
                    {onHelpful && <Button size="sm" variant="ghost" aria-pressed={on} className={cn("ms-auto tabular-nums", on && "text-accent")} onClick={() => { setMine(on ? mine.filter((x) => x !== r.id) : [...mine, r.id]); onHelpful(r.id, !on); }}><ThumbsUpIcon /> Helpful {(r.helpful ?? 0) + (on ? 1 : 0) || ""}</Button>}
                  </div>
                </li>
              );
            })}
          </ul>
          {list.length > shown && <Button variant="outline" className="justify-self-center" onClick={() => setShown(shown + pageSize)}>Show {Math.min(pageSize, list.length - shown)} more</Button>}
        </div>
      </div>
    </section>
  );
}
