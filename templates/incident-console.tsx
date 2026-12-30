"use client";

import * as React from "react";
import { ArrowLeftIcon, CheckIcon, SirenIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DescriptionList } from "@/components/ui/description-list";
import { EmptyState } from "@/components/ui/empty-state";
import { MultiSelect } from "@/components/ui/multi-select";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";
import { Textarea } from "@/components/ui/textarea";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { cn } from "@/lib/cn";

type State = "Open" | "Watching" | "Resolved";
type Level = "Critical" | "High" | "Low";
interface Incident { id: string; title: string; service: string; level: Level; state: State; lead: string; started: string; log: TimelineItem[] }
const start: Incident[] = [
  { id: "INC-84", title: "Card payments fail for some banks", service: "Payments", level: "Critical", state: "Open", lead: "Priya Nair", started: "10:42", log: [{ title: "Priya joined", time: "10:47", body: "Failures come from one bank gateway." }, { title: "Alert fired", time: "10:42", body: "Failed payments passed 5%.", tone: "danger" }] },
  { id: "INC-83", title: "Search results arrive slowly", service: "Search", level: "High", state: "Open", lead: "Marek Zielinski", started: "09:58", log: [{ title: "Alert fired", time: "09:58", body: "Answers take over two seconds.", tone: "warning" }] },
  { id: "INC-82", title: "Emails sent twice", service: "Mail", level: "High", state: "Watching", lead: "Tomas Reyes", started: "08:20", log: [{ title: "Fix released", time: "09:05", body: "No doubles in the last hour.", tone: "success" }, { title: "Reported by support", time: "08:20" }] },
  { id: "INC-81", title: "Export button missing on tablets", service: "Web", level: "Low", state: "Watching", lead: "Ines Okafor", started: "Yesterday", log: [{ title: "Fix released", time: "Yesterday", tone: "success" }] },
  { id: "INC-80", title: "Login page timed out", service: "Accounts", level: "Critical", state: "Resolved", lead: "Priya Nair", started: "27 Dec", log: [{ title: "Resolved", time: "27 Dec", body: "A full disk. Alerts now fire at 80%.", tone: "success" }] },
];
const states: State[] = ["Open", "Watching", "Resolved"];
const levels: Level[] = ["Critical", "High", "Low"];
const tone = { Critical: "danger", High: "warning", Low: "neutral" } as const;
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");

/** `hideNav` drops the page header when a host page already provides one. */
export default function IncidentConsoleTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [list, setList] = React.useState(start);
  const [at, setAt] = React.useState(start[0].id);
  // Narrow screens show one pane at a time.
  const [reading, setReading] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [show, setShow] = React.useState("All");
  const [level, setLevel] = React.useState<string[]>([]);
  const [text, setText] = React.useState("");
  const id = React.useId();
  const pane = React.useRef<HTMLHeadingElement>(null);
  const found = list.filter((i) => (show === "All" || i.state === show) && (!level.length || level.includes(i.level)) && `${i.id} ${i.title} ${i.service}`.toLowerCase().includes(q.trim().toLowerCase()));
  const one = list.find((i) => i.id === at)!;
  // Call your API here, then update the list with its answer.
  const change = (p: Partial<Incident>, entry: TimelineItem) => setList((s) => s.map((i) => (i.id === at ? { ...i, ...p, log: [{ time: "Now", ...entry }, ...i.log] } : i)));
  const post = (e: React.FormEvent) => { e.preventDefault(); if (!text.trim()) return; change({}, { title: "Update", body: text.trim() }); setText(""); };
  const open = (i: string) => { setAt(i); setText(""); setReading(true); requestAnimationFrame(() => pane.current?.focus()); };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 @3xl:px-8">
        {!hideNav && (
          <header className={cn("flex flex-wrap items-center justify-between gap-3", reading && "@max-4xl:hidden")}>
            <h1 className="text-2xl font-semibold tracking-tight">Incidents</h1>
            <Badge variant="danger">{list.filter((i) => i.state === "Open").length} open</Badge>
          </header>
        )}
        <main className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section aria-label="Incident list" className={cn("grid min-w-0 content-start gap-4", reading && "@max-4xl:hidden")}>
            <div className="grid gap-3 @lg:grid-cols-[minmax(0,1fr)_192px]">
              <SearchField aria-label="Search incidents" placeholder="Search incidents" value={q} onValueChange={setQ} />
              <MultiSelect aria-label="Severity" placeholder="Any severity" options={levels.map((l) => ({ value: l, label: l }))} value={level} onValueChange={setLevel} maxShown={1} />
            </div>
            <Segmented aria-label="Status" size="sm" className="justify-self-start" value={show} onValueChange={setShow} options={["All", ...states].map((s) => ({ value: s, label: s }))} />
            {found.length === 0 && <EmptyState icon={<SirenIcon />} title="No incident matches" description="Try another word or severity." action={<Button size="sm" variant="secondary" onClick={() => { setQ(""); setShow("All"); setLevel([]); }}>Clear filters</Button>} />}
            {states.map((s) => {
              const group = found.filter((i) => i.state === s);
              return group.length > 0 && (
                <div key={s} className="grid gap-2">
                  <h2 className="px-3 text-sm font-medium text-muted">{s} <span className="tabular-nums">{group.length}</span></h2>
                  <ul className="overflow-hidden rounded-card border border-card-border bg-card shadow-card">
                    {group.map((i) => (
                      <li key={i.id} className="border-b border-rule last:border-0">
                        <button type="button" aria-current={i.id === at || undefined} onClick={() => open(i.id)} className={cn("flex w-full items-center gap-3 p-3 text-start hover:bg-paper-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus", i.id === at && "@4xl:bg-accent-wash")}>
                          <span className="grid min-w-0 flex-1 gap-1"><span className="truncate font-medium">{i.title}</span><span className="flex gap-3 text-sm text-muted"><span>{i.id}</span><span>{i.service}</span><span>{i.started}</span></span></span>
                          <Badge variant={tone[i.level]}>{i.level}</Badge>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
          <section aria-labelledby={`${id}-title`} className={cn("grid min-w-0 content-start gap-6 self-start @4xl:sticky @4xl:top-6 @4xl:rounded-panel @4xl:border @4xl:border-card-border @4xl:bg-card @4xl:p-6 @4xl:shadow-card", !reading && "@max-4xl:hidden")}>
            <Button variant="ghost" size="sm" className="-ms-3 justify-self-start @4xl:hidden" onClick={() => setReading(false)}><ArrowLeftIcon className="rtl:rotate-180" /> Incidents</Button>
            <div className="grid gap-3">
              <div className="flex flex-wrap gap-2"><Badge variant={tone[one.level]}>{one.level}</Badge><Badge variant={one.state === "Resolved" ? "success" : "neutral"}>{one.state}</Badge></div>
              <h2 id={`${id}-title`} ref={pane} tabIndex={-1} className="text-xl font-semibold tracking-tight outline-none">{one.title}</h2>
            </div>
            <DescriptionList items={[
              { id: "service", term: "Service", description: one.service },
              { id: "lead", term: "Lead", description: <span className="flex items-center gap-2"><Avatar size="xs" fallback={initials(one.lead)} alt="" />{one.lead}</span> },
              { id: "started", term: "Started", description: one.started },
            ]} />
            <div className="flex flex-wrap gap-2">
              {one.state !== "Resolved" && <Button size="sm" onClick={() => change({ state: "Resolved" }, { title: "Resolved", tone: "success" })}><CheckIcon /> Resolve</Button>}
              {one.state === "Open" && <Button size="sm" variant="secondary" onClick={() => change({ state: "Watching" }, { title: "Moved to Watching", tone: "accent" })}>Watch</Button>}
              {one.state === "Resolved" && <Button size="sm" variant="secondary" onClick={() => change({ state: "Open" }, { title: "Opened again", tone: "warning" })}>Open again</Button>}
            </div>
            <form onSubmit={post} className="grid gap-2">
              <label htmlFor={`${id}-update`} className="text-sm font-medium">Post an update</label>
              <Textarea id={`${id}-update`} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="What do you know now?" />
              <Button type="submit" size="sm" variant="secondary" className="justify-self-end" disabled={!text.trim()}>Post</Button>
            </form>
            <Timeline items={one.log} />
          </section>
        </main>
      </div>
    </div>
  );
}
