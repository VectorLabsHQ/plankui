"use client";

import * as React from "react";
import { ChevronRightIcon, FileTextIcon, MenuIcon, PenLineIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { SearchField } from "@/components/ui/search-field";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";

interface Page { id: string; parent?: string; title: string; by: string; edited: string; body: string }
// Sample pages. Store your own wherever you like: a page is a title and some Markdown.
const start: Page[] = [
  { id: "handbook", title: "Handbook", by: "Lena Holm", edited: "12 Dec 2026", body: "How we work, in a few short pages. Start with **Your first week** if you are new.\n\n## Where things are\n\n| What | Where |\n| --- | --- |\n| Holidays | People, then Time off |\n| Laptops and screens | Ask in the office channel |\n| Expenses | Before the 25th of each month |" },
  { id: "week", parent: "handbook", title: "Your first week", by: "Lena Holm", edited: "3 Dec 2026", body: "Take it slowly. Nobody expects you to know everything by Friday.\n\n1. Meet your buddy on Monday at 10:00.\n2. Set up your laptop. Most of it happens by itself.\n3. Sit in on two support calls.\n4. Ship something small, even a typo.\n\n> Write down what confused you. The next person will thank you." },
  { id: "off", parent: "handbook", title: "Time off", by: "Marek Zielinski", edited: "28 Nov 2026", body: "Everyone has 25 days a year, plus the public holidays where they live.\n\n- Tell your team two weeks ahead for more than three days.\n- One day off needs no reason and no notice beyond the day before.\n- Days left in December move to the next year, up to five." },
  { id: "product", title: "Product", by: "Ines Okafor", edited: "18 Dec 2026", body: "What we are building and why. Each project has one page here, and the page is right when the code is not." },
  { id: "labels", parent: "product", title: "Shipping labels", by: "Ines Okafor", edited: "18 Dec 2026", body: "A label should take one press.\n\n## What we decided\n\n- The last carrier is picked again unless the parcel is over 20 kg.\n- A wrong address is caught before the label is paid for.\n\n## Still open\n\n- [ ] Labels for more than one parcel\n- [ ] Printing without a PDF" },
  { id: "carriers", parent: "labels", title: "Carrier limits", by: "Priya Nair", edited: "9 Dec 2026", body: "| Carrier | Heaviest | Longest side |\n| --- | --- | --- |\n| Northline | 30 kg | 120 cm |\n| Postway | 20 kg | 100 cm |\n| Cargo Bike Co | 60 kg | 180 cm |\n\nLimits live in `carriers.json`, so change them there first." },
  { id: "returns", parent: "product", title: "Returns", by: "Tomas Reyes", edited: "1 Dec 2026", body: "Customers start a return themselves from their order email. We only step in when a parcel is damaged." },
  { id: "incidents", title: "When something breaks", by: "Priya Nair", edited: "20 Dec 2026", body: "1. Say so in the incidents channel. Too early is fine.\n2. One person leads, and one person writes updates.\n3. Post to the status page within 15 minutes.\n4. Write down what happened within two days. No blame." },
];

/** `hideNav` drops the page header when a host page already provides one. */
export default function KnowledgeBaseTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [pages, setPages] = React.useState(start);
  const [at, setAt] = React.useState("labels");
  const [closed, setClosed] = React.useState<Set<string>>(new Set());
  const [q, setQ] = React.useState("");
  const [menu, setMenu] = React.useState(false);
  const [draft, setDraft] = React.useState<string | null>(null);
  const page = pages.find((p) => p.id === at)!;
  const trail: Page[] = [];
  for (let p: Page | undefined = page; p; p = pages.find((x) => x.id === p!.parent)) trail.unshift(p);
  const kids = pages.filter((p) => p.parent === at);
  const found = q.trim() ? pages.filter((p) => `${p.title} ${p.body}`.toLowerCase().includes(q.trim().toLowerCase())) : null;
  const go = (id: string) => { setAt(id); setMenu(false); setDraft(null); setQ(""); };

  const item = (p: Page, depth: number, parent: boolean) => (
    <div className={cn("flex items-center rounded-input", p.id === at ? "bg-paper-3 font-medium" : "text-ink-2 hover:bg-paper-3")} style={{ paddingInlineStart: depth * 16 }}>
      {parent ? (
        <button type="button" aria-expanded={!closed.has(p.id)} aria-label={`Pages under ${p.title}`} onClick={() => setClosed((c) => { const n = new Set(c); if (!n.delete(p.id)) n.add(p.id); return n; })} className="grid size-8 shrink-0 place-items-center rounded-input text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"><ChevronRightIcon className={cn("rtl:-scale-x-100 size-3 transition-transform duration-[var(--dur-short)]", !closed.has(p.id) && "rotate-90 rtl:-rotate-90")} /></button>
      ) : <FileTextIcon aria-hidden className="mx-2 size-4 shrink-0 text-muted" />}
      <button type="button" aria-current={p.id === at ? "page" : undefined} onClick={() => go(p.id)} className="min-h-8 min-w-0 flex-1 truncate rounded-input pe-2 text-start text-sm focus-visible:outline-2 focus-visible:outline-focus">{p.title}</button>
    </div>
  );
  const branch = (parent: string | undefined, depth: number): React.ReactNode => (
    <ul className="grid gap-1">
      {pages.filter((p) => p.parent === parent).map((p) => {
        const has = pages.some((x) => x.parent === p.id);
        return <li key={p.id} className="grid gap-1">{item(p, depth, has)}{has && !closed.has(p.id) && branch(p.id, depth + 1)}</li>;
      })}
    </ul>
  );
  const nav = (
    <nav aria-label="Pages" className="grid content-start gap-4">
      <SearchField size="sm" aria-label="Search pages" placeholder="Search pages" value={q} onValueChange={setQ} />
      {found ? (found.length ? <ul className="grid gap-1">{found.map((p) => <li key={p.id}>{item(p, 0, false)}</li>)}</ul> : <p role="status" className="px-2 text-sm text-muted">No page mentions “{q}”.</p>) : branch(undefined, 0)}
    </nav>
  );

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-7xl @3xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden border-e border-rule p-4 @3xl:block">
          {!hideNav && <p className="mb-4 px-2 font-semibold">Halyard wiki</p>}
          {nav}
        </aside>
        <main className="grid min-w-0 content-start gap-8 px-4 py-6 @3xl:px-12 @3xl:py-8">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Sheet open={menu} onOpenChange={setMenu}>
                <SheetTrigger asChild><Button size="icon-sm" variant="ghost" aria-label="Pages" className="@3xl:hidden"><MenuIcon /></Button></SheetTrigger>
                <SheetContent side="left"><SheetHeader><SheetTitle>Pages</SheetTitle></SheetHeader>{nav}</SheetContent>
              </Sheet>
              <ol aria-label="Where this page is" className="flex min-w-0 items-center gap-2 text-sm text-muted">
                {trail.map((p, i) => <li key={p.id} className="flex min-w-0 items-center gap-2">{i > 0 && <ChevronRightIcon aria-hidden className="size-3 shrink-0 rtl:rotate-180" />}{i < trail.length - 1 ? <button type="button" onClick={() => go(p.id)} className="truncate rounded-sm hover:text-ink focus-visible:outline-2 focus-visible:outline-focus">{p.title}</button> : <span className="truncate text-ink-2">{p.title}</span>}</li>)}
              </ol>
            </div>
            {draft === null && <Button size="sm" variant="secondary" onClick={() => setDraft(page.body)}><PenLineIcon /> Edit</Button>}
          </div>
          <article className="grid max-w-3xl gap-6">
            <h1 className="text-balance text-3xl font-semibold tracking-tight">{page.title}</h1>
            <p className="flex items-center gap-2 text-sm text-muted"><Avatar fallback={page.by.split(" ").map((w) => w[0]).join("")} size="sm" aria-hidden /> {page.by}, edited {page.edited}</p>
            {draft === null ? <Markdown>{page.body}</Markdown> : (
              <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setPages((ps) => ps.map((p) => (p.id === at ? { ...p, body: draft, by: "You", edited: "just now" } : p))); setDraft(null); }}>
                <Textarea autoFocus aria-label={`Text of ${page.title}, in Markdown`} rows={14} value={draft} onChange={(e) => setDraft(e.target.value)} className="font-mono text-sm" />
                <div className="flex gap-2"><Button type="submit">Save page</Button><Button type="button" variant="ghost" onClick={() => setDraft(null)}>Cancel</Button></div>
              </form>
            )}
            {draft === null && kids.length > 0 && (
              <section aria-labelledby="kb-inside" className="grid gap-3 border-t border-rule pt-6">
                <h2 id="kb-inside" className="font-semibold">Inside this page</h2>
                <ul className="grid gap-3 @lg:grid-cols-2">{kids.map((k) => <li key={k.id}><button type="button" onClick={() => go(k.id)} className="flex min-h-14 w-full items-center gap-3 rounded-card border border-card-border bg-card px-4 text-start text-sm font-medium shadow-card hover:border-rule-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"><FileTextIcon className="size-4 shrink-0 text-muted" /> {k.title}</button></li>)}</ul>
              </section>
            )}
          </article>
        </main>
      </div>
    </div>
  );
}
