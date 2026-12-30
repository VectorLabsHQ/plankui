"use client";

import * as React from "react";
import { BellIcon, CheckIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart } from "@/components/ui/line-chart";
import { Segmented } from "@/components/ui/segmented";
import { Sparkline } from "@/components/ui/sparkline";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { cn } from "@/lib/cn";

const services = [
  { id: "api", name: "API", base: 170, slow: false },
  { id: "web", name: "Web app", base: 230, slow: false },
  { id: "search", name: "Search", base: 420, slow: true },
  { id: "pay", name: "Payments", base: 300, slow: false },
];
// Made-up readings: a steady wave, and a climb at the end for the slow service. Feed your own metrics in here.
const read = (base: number, n: number, slow: boolean) => Array.from({ length: n }, (_, i) => Math.round(base + Math.sin(i * 1.7) * base * 0.08 + Math.cos(i * 0.6) * base * 0.06 + (slow && i > n * 0.7 ? (i - n * 0.7) * (base / (n * 0.2)) : 0)));
const two = (n: number) => String(n).padStart(2, "0");
const windows = {
  "1h": Array.from({ length: 12 }, (_, i) => `10:${two(i * 5)}`),
  "24h": Array.from({ length: 24 }, (_, i) => `${two(i)}:00`),
  "7d": ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"],
};
const start = [
  { id: "1", title: "Search answers are slow", text: "Over 800 ms for ten minutes", time: "10:48", level: "High" },
  { id: "2", title: "Disk at 82% on db-2", text: "Fills in about nine days", time: "09:30", level: "Low" },
  { id: "3", title: "Certificate ends soon", text: "status.halyard.example, 14 days left", time: "08:00", level: "Low" },
];

/** `hideNav` drops the page header when a host page already provides one. */
export default function ServiceMonitoringTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [span, setSpan] = React.useState<keyof typeof windows>("1h");
  const [on, setOn] = React.useState<string[]>(["api", "search"]);
  const [alerts, setAlerts] = React.useState(start);
  const labels = windows[span];
  const flip = (id: string) => setOn((s) => (s.includes(id) ? (s.length > 1 ? s.filter((x) => x !== id) : s) : [...s, id]));
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 @3xl:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {hideNav ? <p className="text-sm text-muted">Pick services to compare.</p> : <h1 className="text-2xl font-semibold tracking-tight">Services</h1>}
          <Segmented aria-label="Time window" size="sm" value={span} onValueChange={(v) => setSpan(v as keyof typeof windows)} options={[{ value: "1h", label: "Hour" }, { value: "24h", label: "Day" }, { value: "7d", label: "Week" }]} />
        </div>
        <main className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid min-w-0 content-start gap-6">
            <ul aria-label="Services in the chart" className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-4">
              {services.map((s) => (
                <li key={s.id}>
                  <button type="button" aria-pressed={on.includes(s.id)} onClick={() => flip(s.id)} className={cn("grid w-full gap-3 rounded-card border bg-card p-4 text-start shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", on.includes(s.id) ? "border-accent" : "border-card-border hover:border-rule-2")}>
                    <span className="flex items-center justify-between gap-2 text-sm"><span className="font-medium">{s.name}</span><StatusIndicator tone={s.slow ? "warning" : "success"} label={s.slow ? "Slow" : "Up"} /></span>
                    <span className="flex items-end justify-between gap-2"><span className="text-2xl font-semibold tabular-nums tracking-tight">{read(s.base, 12, s.slow).at(-1)} <span className="text-sm font-normal text-muted">ms</span></span><Sparkline aria-label={`${s.name}, answer time`} width={72} height={28} values={read(s.base, 16, s.slow)} color={s.slow ? "var(--warning)" : "var(--accent)"} /></span>
                  </button>
                </li>
              ))}
            </ul>
            <Card>
              <CardHeader><CardTitle>Answer time</CardTitle></CardHeader>
              <CardContent><LineChart aria-label="Answer time in milliseconds" labels={labels} maxLabels={6} format={(n) => `${Math.round(n)} ms`} series={services.filter((s) => on.includes(s.id)).map((s) => ({ name: s.name, values: read(s.base, labels.length, s.slow) }))} /></CardContent>
            </Card>
          </div>
          <section aria-labelledby="monitoring-alerts" className="grid content-start gap-3">
            <h2 id="monitoring-alerts" className="flex h-9 items-center gap-2 font-semibold"><BellIcon className="size-4 text-muted" /> Alerts <span className="font-normal tabular-nums text-muted">{alerts.length}</span></h2>
            {alerts.length === 0 && <p className="rounded-card border border-card-border bg-card p-6 text-center text-sm text-muted shadow-card">Nothing needs you right now.</p>}
            <ul className="grid gap-3 @2xl:@max-5xl:grid-cols-2">
              {alerts.map((a) => (
                <li key={a.id} className="grid gap-3 rounded-card border border-card-border bg-card p-4 shadow-card">
                  <div className="grid gap-1"><p className="flex items-start justify-between gap-3 font-medium">{a.title}<Badge variant={a.level === "High" ? "warning" : "neutral"}>{a.level}</Badge></p><p className="text-sm text-muted">{a.text}</p></div>
                  <div className="flex items-center justify-between gap-3"><span className="text-sm tabular-nums text-muted">{a.time}</span><Button size="sm" variant="secondary" aria-label={`Got it: ${a.title}`} onClick={() => setAlerts((s) => s.filter((x) => x.id !== a.id))}><CheckIcon /> Got it</Button></div>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}
