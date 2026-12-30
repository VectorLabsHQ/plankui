"use client";

import { useState } from "react";
import { ArrowLeftIcon, ClockIcon, NewspaperIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";

type Tag = "Product" | "Engineering" | "Guides";
interface Section { heading: string; paras: string[] }
interface Post { id: number; title: string; summary: string; tag: Tag; author: string; date: string; minutes: number; sections: Section[] }
const posts: Post[] = [
  {
    id: 1, title: "Status pages in your own words", tag: "Product", author: "Ana Kovač", date: "18 December 2026", minutes: 4,
    summary: "Incident updates now come with templates you write once, so the first message goes out in seconds.",
    sections: [
      { heading: "Why templates", paras: ["The first update is the one people wait for. Writing it from scratch while the alarm rings is slow.", "Templates let you write the calm version ahead of time, then fill in the service and the time."] },
      { heading: "How they work", paras: ["Open Settings, then Templates. Each template has a title, a body and the status it sets.", "When you open an incident, pick a template and Halyard fills in the parts it knows."] },
      { heading: "What comes next", paras: ["Templates per service are next, so the database team can keep its own wording."] },
    ],
  },
  {
    id: 2, title: "How we cut alert noise by grouping", tag: "Engineering", author: "Leo Duarte", date: "4 December 2026", minutes: 7,
    summary: "One failing database used to page you eleven times. Now it pages you once, with the other ten folded in.",
    sections: [
      { heading: "The problem", paras: ["When a shared service fails, every check that depends on it fails too. Each one sent its own alert."] },
      { heading: "Grouping by cause", paras: ["Checks that fail within a minute of each other and share a dependency now open one incident.", "The incident lists every check it holds, so nothing is hidden."] },
      { heading: "Results so far", paras: ["Teams in the trial got fewer pages at night. We will share numbers once the trial ends."] },
    ],
  },
  {
    id: 3, title: "Writing an incident update people trust", tag: "Guides", author: "Priya Shah", date: "20 November 2026", minutes: 5,
    summary: "Say what is broken, who it affects and when you will post next. Leave the guessing out.",
    sections: [
      { heading: "Start with impact", paras: ["Readers want to know if this is why their checkout fails. Name the feature, not the server."] },
      { heading: "Promise the next update", paras: ["“Next update in 30 minutes” tells people they can stop refreshing. Then keep the promise."] },
    ],
  },
  {
    id: 4, title: "On-call rotas without a spreadsheet", tag: "Product", author: "Noor Haddad", date: "6 November 2026", minutes: 3,
    summary: "Build a weekly rota, swap a shift in two clicks and see who is on call from the incident page.",
    sections: [
      { heading: "Set up a rota", paras: ["Add people, choose the hand-over day and time, and Halyard fills the weeks ahead."] },
      { heading: "Swapping a shift", paras: ["Open the shift, choose Swap and pick a teammate. They get an email to accept."] },
    ],
  },
];
const tone: Record<Tag, "accent" | "success" | "warning"> = { Product: "accent", Engineering: "success", Guides: "warning" };
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");
const anchor = (postId: number, i: number) => `blog-${postId}-s${i}`;

/** `hideNav` drops the page header when a host page already provides one. */
export default function BlogTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("All");
  const [openId, setOpenId] = useState<number | null>(null);
  const shown = posts.filter((p) => (tag === "All" || p.tag === tag) && `${p.title} ${p.summary} ${p.author}`.toLowerCase().includes(q.toLowerCase()));
  const open = posts.find((p) => p.id === openId);
  const reset = () => { setQ(""); setTag("All"); };

  if (open) {
    return (
      <div className="@container min-h-full bg-paper text-ink">
        <main className="mx-auto grid max-w-5xl content-start gap-6 p-4 @xl:p-8">
          <Button variant="ghost" size="sm" onClick={() => setOpenId(null)} className="w-fit"><ArrowLeftIcon className="rtl:rotate-180" /> All posts</Button>
          <div className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_200px]">
            <article className="grid max-w-prose content-start gap-6">
              <header className="grid gap-3">
                <Badge variant={tone[open.tag]} className="w-fit">{open.tag}</Badge>
                <h2 className="text-[clamp(1.5rem,3cqi,2.25rem)] leading-tight">{open.title}</h2>
                <p className="text-ink-2">{open.summary}</p>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                  <span className="flex items-center gap-2 text-ink-2"><Avatar size="xs" fallback={initials(open.author)} /> {open.author}</span>
                  <time>{open.date}</time>
                  <span className="flex items-center gap-1"><ClockIcon className="size-3.5" /> {open.minutes} min read</span>
                </p>
              </header>
              {open.sections.map((s, i) => (
                <section key={s.heading} id={anchor(open.id, i)} aria-labelledby={`${anchor(open.id, i)}-h`} className="grid scroll-mt-4 gap-3">
                  <h3 id={`${anchor(open.id, i)}-h`} className="text-lg font-semibold">{s.heading}</h3>
                  {s.paras.map((p) => <p key={p} className="text-ink-2">{p}</p>)}
                </section>
              ))}
            </article>
            <nav aria-label="On this page" className="order-first grid content-start gap-2 text-sm @3xl:sticky @3xl:top-4 @3xl:order-none @3xl:self-start">
              <p className="font-medium">On this page</p>
              <ul className="grid gap-2 border-s border-rule ps-3">
                {open.sections.map((s, i) => <li key={s.heading}><a href={`#${anchor(open.id, i)}`} className="text-muted no-underline hover:text-ink">{s.heading}</a></li>)}
              </ul>
            </nav>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-5xl content-start gap-6 p-4 @xl:p-8">
        {!hideNav && (
          <header className="grid gap-1">
            <h2 className="text-xl">Halyard blog</h2>
            <p className="text-sm text-muted">Product news, how we build it and guides for on-call teams.</p>
          </header>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <SearchField value={q} onValueChange={setQ} placeholder="Search posts" aria-label="Search posts" className="min-w-[220px] flex-1 @3xl:max-w-sm" />
          <Segmented size="sm" aria-label="Tag" value={tag} onValueChange={setTag} options={["All", "Product", "Engineering", "Guides"].map((t) => ({ value: t, label: t }))} />
        </div>
        <p aria-live="polite" className="sr-only">{shown.length} posts shown</p>

        {shown.length === 0 ? (
          <EmptyState
            icon={<NewspaperIcon />}
            title="No posts match"
            description={q ? `Nothing for “${q}”${tag === "All" ? "" : ` in ${tag}`}.` : `No ${tag.toLowerCase()} posts yet.`}
            action={<Button variant="secondary" size="sm" onClick={reset}>Clear search and tag</Button>}
            className="py-14"
          />
        ) : (
          <ul className="grid divide-y divide-rule">
            {shown.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className="grid w-full gap-2 rounded-card py-6 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus group"
                >
                  <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    <Badge variant={tone[p.tag]}>{p.tag}</Badge>
                    <time>{p.date}</time>
                    <span>{p.minutes} min read</span>
                  </span>
                  <span className="text-lg font-semibold leading-snug group-hover:text-accent">{p.title}</span>
                  <span className="max-w-prose text-ink-2">{p.summary}</span>
                  <span className="flex items-center gap-2 text-sm text-ink-2"><Avatar size="xs" fallback={initials(p.author)} /> {p.author}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
