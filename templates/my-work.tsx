"use client";

import { useState } from "react";
import { ArrowRightIcon, CheckIcon, PlusIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ClickableCard, ClickableCardLink } from "@/components/ui/clickable-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { LineChart } from "@/components/ui/line-chart";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";

type Day = "Late" | "Today" | "This week" | "Later";
interface Task { id: number; name: string; project: string; day: Day; points: number; done?: boolean }
const people = ["Ines Okafor", "Tomas Reyes", "Priya Nair", "Marek Zielinski"];
const projects = [
  { name: "Label printing", lead: 0, due: "15 Jan", health: "On track", why: "Two tasks left before the beta", hue: "var(--accent)" },
  { name: "New checkout", lead: 1, due: "23 Feb", health: "At risk", why: "Waits for the payments review", hue: "var(--chart-2)" },
  { name: "Help pages", lead: 2, due: "18 Feb", health: "On track", why: "Nine of fourteen written", hue: "var(--chart-3)" },
  { name: "Shop import", lead: 3, due: "30 Jan", health: "Stuck", why: "The old shop has no export", hue: "var(--chart-4)" },
] as const;
const start: Task[] = [
  { id: 1, name: "Answer the printer question from Lisbon", project: "Label printing", day: "Late", points: 1 },
  { id: 2, name: "Review the pay button fix", project: "New checkout", day: "Today", points: 2 },
  { id: 3, name: "Write the page about refunds", project: "Help pages", day: "Today", points: 3 },
  { id: 4, name: "Try the import with a real shop", project: "Shop import", day: "Today", points: 5 },
  { id: 5, name: "Agree on paper sizes", project: "Label printing", day: "This week", points: 2 },
  { id: 6, name: "Plan the beta with five shops", project: "New checkout", day: "This week", points: 3 },
  { id: 7, name: "Record a short tour", project: "Help pages", day: "Later", points: 3 },
];
const days: Day[] = ["Late", "Today", "This week", "Later"];
const tone = { "On track": "success", "At risk": "warning", Stuck: "danger" } as const;
const SPRINT = 48;
const burnt = [48, 46, 41, 39, 33, 30, 27];
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");

/** `hideNav` drops the page header when a host page already provides one. */
export default function MyWorkTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [tasks, setTasks] = useState(start);
  const [project, setProject] = useState<string | null>(null);
  const [show, setShow] = useState("open");
  const [text, setText] = useState("");
  const mine = tasks.filter((t) => !project || t.project === project);
  const shown = mine.filter((t) => (show === "done") === !!t.done);
  const doneNow = tasks.filter((t) => t.done).reduce((n, t) => n + t.points, 0);
  const left = burnt[burnt.length - 1] - doneNow;
  const today = tasks.filter((t) => !t.done && (t.day === "Today" || t.day === "Late")).length;
  const flip = (id: number) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!text.trim()) return; setTasks((all) => [...all, { id: Date.now(), name: text.trim(), project: project ?? projects[0].name, day: "Today", points: 1 }]); setText(""); setShow("open"); };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-6xl content-start gap-6 p-4 @3xl:p-8">
        {!hideNav && <header className="grid gap-1"><h1 className="text-2xl font-semibold tracking-tight">My work</h1><p className="text-sm text-muted">{today ? `${today} ${today === 1 ? "task" : "tasks"} to finish today` : "Nothing left for today"}, Tuesday 12 January</p></header>}
        <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
              <CardTitle>{project ?? "All tasks"}</CardTitle>
              <div className="flex items-center gap-2">{project && <Button size="sm" variant="ghost" onClick={() => setProject(null)}>All projects</Button>}<Segmented size="sm" aria-label="Show" value={show} onValueChange={setShow} options={[{ value: "open", label: "Open" }, { value: "done", label: "Done" }]} /></div>
            </CardHeader>
            <CardContent className="grid gap-6">
              {days.map((d) => {
                const list = shown.filter((t) => t.day === d);
                return list.length > 0 && (
                  <section key={d} className="grid gap-1">
                    <h2 className={cn("text-sm font-medium", d === "Late" ? "text-danger" : "text-muted")}>{d}</h2>
                    <ul className="divide-y divide-rule">
                      {list.map((t) => (
                        <li key={t.id} className="flex min-h-12 items-center gap-3 py-2">
                          <Checkbox id={`task-${t.id}`} checked={!!t.done} onCheckedChange={() => flip(t.id)} />
                          <label htmlFor={`task-${t.id}`} className={cn("min-w-0 flex-1 text-sm", t.done && "text-muted line-through")}>{t.name}</label>
                          <span className="hidden items-center gap-2 text-sm text-muted @xl:flex"><span aria-hidden className="size-2 rounded-full" style={{ background: projects.find((p) => p.name === t.project)?.hue }} />{t.project}</span>
                          <Badge>{t.points}<span className="sr-only"> points</span></Badge>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
              {!shown.length && <EmptyState icon={<CheckIcon />} title={show === "done" ? "Nothing done yet" : "All done here"} description={show === "done" ? "Tick a task and it moves here." : "Add a task, or look at another project."} />}
              <form onSubmit={add} className="flex gap-2"><Input aria-label="New task" placeholder={`Add a task${project ? ` to ${project}` : ""}`} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" variant="secondary" disabled={!text.trim()}><PlusIcon /> Add</Button></form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Sprint 14</CardTitle></CardHeader>
            <CardContent className="grid gap-4">
              <p className="flex items-baseline gap-2"><span className="text-3xl font-semibold tabular-nums tracking-tight">{left}</span><span className="text-sm text-muted">of {SPRINT} points left, 3 days to go</span></p>
              <LineChart height={160} curved={false} maxLabels={5} aria-label="Points left against the plan" labels={["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].map((n) => `Day ${n}`).slice(0, 7)} series={[{ name: "Left", values: [...burnt.slice(0, -1), left] }, { name: "Plan", dashed: true, color: "var(--muted)", values: burnt.map((_, i) => Math.round(SPRINT - (SPRINT / 9) * i)) }]} />
            </CardContent>
          </Card>
        </div>
        <section aria-labelledby="mw-projects" className="grid gap-3">
          <h2 id="mw-projects" className="font-semibold">Projects</h2>
          <div className="grid gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
            {projects.map((p) => {
              const list = tasks.filter((t) => t.project === p.name);
              const done = list.filter((t) => t.done).length;
              return (
                <ClickableCard key={p.name} className={cn("grid content-start gap-4 p-4", project === p.name && "border-accent")}>
                  <div className="flex items-start justify-between gap-2"><ClickableCardLink aria-pressed={project === p.name} onClick={() => setProject(project === p.name ? null : p.name)} className="font-semibold">{p.name}</ClickableCardLink><Badge variant={tone[p.health]}>{p.health}</Badge></div>
                  <p className="text-sm text-muted">{p.why}</p>
                  <Progress value={(done / list.length) * 100} aria-label={`${done} of ${list.length} of your tasks done`} />
                  <div className="flex items-center justify-between text-sm text-muted"><span className="flex items-center gap-2"><Avatar size="sm" className="size-6 text-xs" fallback={initials(people[p.lead])} alt={people[p.lead]} />Due {p.due}</span><ArrowRightIcon aria-hidden className="size-4 rtl:rotate-180" /></div>
                </ClickableCard>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
