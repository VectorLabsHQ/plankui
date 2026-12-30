"use client";

import * as React from "react";
import { ArrowRightIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ImageCompare } from "@/components/ui/image-compare";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";

type Kind = "Product" | "Brand";
// Each cover is drawn in code so the template works offline; put your own pictures here.
const work: { id: string; name: string; year: string; kind: Kind; text: string; cover: React.ReactNode }[] = [
  { id: "halyard", name: "Halyard", year: "2026", kind: "Product", text: "Status pages that write their own updates.", cover: <div className="flex items-end gap-1 bg-accent-wash p-8">{Array.from({ length: 24 }, (_, i) => <span key={i} className={cn("flex-1 rounded-sm", i === 17 ? "bg-warning" : "bg-accent")} style={{ height: `${50 + ((i * 17) % 40)}%` }} />)}</div> },
  { id: "corner", name: "Corner Bakery", year: "2025", kind: "Brand", text: "A name, a mark and forty bags of flour.", cover: <div className="grid place-items-center bg-[var(--chart-4)] font-display text-6xl font-semibold tracking-tight text-black">corner</div> },
  { id: "northline", name: "Northline Post", year: "2025", kind: "Product", text: "Tracking a parcel without a tracking number.", cover: <div className="grid place-items-center bg-graphite p-8"><svg viewBox="0 0 200 100" className="w-full" fill="none" stroke="var(--graphite-ink)" strokeWidth="2"><path d="M10 80C60 80 50 20 100 20S150 60 190 30" strokeDasharray="4 6" /><circle cx="10" cy="80" r="5" fill="var(--graphite-ink)" /><circle cx="190" cy="30" r="5" fill="var(--accent)" stroke="none" /></svg></div> },
  { id: "tide", name: "Tide Table", year: "2024", kind: "Brand", text: "Posters for a harbour swimming club.", cover: <div className="overflow-hidden bg-paper-3"><svg className="size-full" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" fill="none" stroke="var(--ink)" strokeWidth="3">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-10 ${i * 15}q26 -14 52 0t52 0 52 0 52 0 52 0`} />)}</svg></div> },
];
const EMAIL = "hello@ines-okafor.example";

/** `hideNav` drops the page header when a host page already provides one. */
export default function PortfolioPageTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [kind, setKind] = React.useState("All");
  const shown = work.filter((w) => kind === "All" || w.kind === kind);
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-5xl gap-16 px-4 py-8 @xl:px-8">
        {!hideNav && (
          <header className="flex items-center justify-between gap-4">
            <span className="font-display text-lg font-semibold">Ines Okafor</span>
            <a href="#portfolio-contact" className="flex min-h-9 items-center rounded-input px-3 text-sm font-medium hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus">Contact</a>
          </header>
        )}
        <main className="grid gap-16">
          <section className="grid gap-4 @3xl:py-8">
            <h1 className="max-w-3xl text-balance font-display text-4xl font-semibold tracking-tight @3xl:text-6xl">I design products that need less explaining</h1>
            <p className="max-w-xl text-lg text-muted">Independent designer in Lisbon, working with small teams on product and brand.</p>
          </section>

          <section aria-labelledby="portfolio-work" className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="portfolio-work" className="text-2xl font-semibold tracking-tight">Work</h2>
              <Segmented aria-label="Kind of work" size="sm" value={kind} onValueChange={setKind} options={["All", "Product", "Brand"].map((v) => ({ value: v, label: v }))} />
            </div>
            <ul className="grid gap-x-6 gap-y-12 @2xl:grid-cols-2">
              {shown.map((w) => (
                <li key={w.id} className="vx-fade-up">
                  <a href={`#${w.id}`} className="group grid gap-4 rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
                    <span aria-hidden className="block aspect-[4/3] overflow-hidden rounded-card [&>*]:size-full [&>*]:transition-transform [&>*]:duration-[var(--dur-spring)] [&>*]:ease-[var(--spring)] group-hover:[&>*]:scale-[1.02]">{w.cover}</span>
                    <span className="grid gap-1"><span className="flex items-baseline justify-between gap-3"><span className="text-lg font-semibold">{w.name}</span><span className="text-sm tabular-nums text-muted">{w.year}</span></span><span className="text-muted">{w.text}</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="portfolio-change" className="grid items-center gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="grid gap-3"><h2 id="portfolio-change" className="text-2xl font-semibold tracking-tight">Before and after</h2><p className="text-muted">Halyard showed every check at once. Now it shows the one that failed.</p></div>
            <ImageCompare
              before={<div className="grid grid-cols-8 gap-1 bg-paper-3 p-8">{Array.from({ length: 40 }, (_, i) => <span key={i} className={cn("rounded-sm", i === 19 ? "bg-warning" : "bg-success")} />)}</div>}
              after={<div className="grid items-center justify-items-end bg-paper-3 p-4 @xl:p-8"><span className="flex items-center gap-2 rounded-card bg-warning-wash p-2 text-xs font-medium @xl:gap-3 @xl:p-4 @xl:text-base text-warning-wash-ink"><span className="size-3 rounded-full bg-warning" />Payments are slow</span></div>}
            />
          </section>

          <section id="portfolio-contact" aria-labelledby="portfolio-contact-h" className="grid justify-items-start gap-4 border-t border-rule py-16">
            <h2 id="portfolio-contact-h" className="text-balance font-display text-3xl font-semibold tracking-tight @3xl:text-5xl">Two projects open from February</h2>
            <div className="flex flex-wrap items-center gap-3"><Button asChild size="lg"><a href={`mailto:${EMAIL}`}>Write to me<ArrowRightIcon className="rtl:rotate-180" /></a></Button><span className="flex items-center gap-2 text-muted">{EMAIL}<CopyButton value={EMAIL} /></span></div>
          </section>
        </main>
      </div>
    </div>
  );
}
