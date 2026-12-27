"use client";

import { useState } from "react";
import { CheckCircleIcon, InfoIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Timeline } from "@/components/ui/timeline";
import { cn } from "@/lib/cn";

type State = "ok" | "degraded" | "down";
interface Service { id: string; name: string; now: State; /** Days ago (0 = today) with trouble. */ bad: Partial<Record<number, Exclude<State, "ok">>> }
const services: Service[] = [
  { id: "api", name: "API", now: "ok", bad: { 12: "degraded", 47: "down" } },
  { id: "dash", name: "Dashboard", now: "ok", bad: { 47: "degraded" } },
  { id: "alerts", name: "Email and SMS alerts", now: "degraded", bad: { 0: "degraded", 63: "degraded" } },
  { id: "pages", name: "Public status pages", now: "ok", bad: {} },
];
interface Update { state: string; time: string; text: string; tone: "warning" | "accent" | "success" | "danger" }
interface Incident { id: number; title: string; date: string; open: boolean; updates: Update[] }
const incidents: Incident[] = [
  { id: 1, title: "SMS alerts arriving late", date: "27 Dec", open: true, updates: [
    { state: "Monitoring", time: "10:40", tone: "accent", text: "Our SMS provider has cleared its queue. Alerts now arrive within a minute. We are watching it." },
    { state: "Identified", time: "10:05", tone: "warning", text: "Delays come from our SMS provider in one region. Email alerts are not affected." },
    { state: "Investigating", time: "09:48", tone: "warning", text: "Some SMS alerts are arriving up to 15 minutes late. We are looking into it." },
  ] },
  { id: 2, title: "API errors in one region", date: "15 Dec", open: false, updates: [
    { state: "Resolved", time: "14:30", tone: "success", text: "Error rates are back to normal. A bad deploy was rolled back." },
    { state: "Investigating", time: "14:02", tone: "danger", text: "About 4% of API requests from Europe return errors." },
  ] },
  { id: 3, title: "API and dashboard down", date: "10 Nov", open: false, updates: [
    { state: "Resolved", time: "03:20", tone: "success", text: "Service is back. A database failover took longer than planned; we have changed the timeout." },
    { state: "Investigating", time: "02:51", tone: "danger", text: "The API and dashboard do not load. We are on it." },
  ] },
];

const DAYS = 90;
const today = new Date(2026, 11, 27);
const dayLabel = (ago: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const words: Record<State, string> = { ok: "Operational", degraded: "Degraded", down: "Outage" };
const dot = { ok: "success", degraded: "warning", down: "danger" } as const;
const bar: Record<State, string> = { ok: "bg-success", degraded: "bg-warning", down: "bg-danger" };
const uptime = (s: Service) => {
  // An outage day counts as half a day down, a degraded day as an hour.
  const lost = Object.values(s.bad).reduce((n, b) => n + (b === "down" ? 0.5 : 1 / 24), 0);
  return (100 * (1 - lost / DAYS)).toFixed(2);
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** `hideNav` drops the page header when a host page already provides one. */
export default function StatusPageTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [subscribed, setSubscribed] = useState<string | null>(null);
  const trouble = services.filter((s) => s.now !== "ok");

  const subscribe = () => {
    const value = email.trim();
    if (!EMAIL.test(value)) return setError("Enter an email address like name@company.example.");
    setError(undefined);
    // The template sends nothing; post `value` to your own subscribe endpoint here.
    setSubscribed(value);
  };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-4xl content-start gap-8 p-4 @xl:p-8">
        {!hideNav && (
          <header className="grid gap-1">
            <h2 className="text-xl">Halyard status</h2>
            <p className="text-sm text-muted">Live status of the Halyard app, API and alerts.</p>
          </header>
        )}

        <p role="status" className={cn("flex items-start gap-3 rounded-panel px-4 py-4 text-sm font-medium", trouble.length ? "bg-warning-wash text-warning-wash-ink" : "bg-success-wash text-success-wash-ink")}>
          {trouble.length ? <InfoIcon aria-hidden className="mt-1 size-4 shrink-0" /> : <CheckCircleIcon aria-hidden className="mt-1 size-4 shrink-0" />}
          {trouble.length ? `Degraded: ${trouble.map((s) => s.name).join(", ")}. Everything else is working.` : "All systems are working."}
        </p>

        <section aria-labelledby="status-services" className="grid gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="status-services" className="text-lg font-semibold">Services</h3>
            <p className="text-sm text-muted">Uptime over the last {DAYS} days</p>
          </div>
          <ul className="vx-glass grid divide-y divide-rule rounded-panel border border-card-border bg-card shadow-card">
            {services.map((s) => (
              <li key={s.id} className="grid gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{s.name}</span>
                  <StatusIndicator tone={dot[s.now]} label={words[s.now]} />
                </div>
                <ol aria-label={`${s.name}, daily status, oldest first`} className="flex h-8 gap-px">
                  {Array.from({ length: DAYS }, (_, i) => DAYS - 1 - i).map((ago) => {
                    const state: State = s.bad[ago] ?? "ok";
                    const label = `${dayLabel(ago)}: ${words[state]}`;
                    return (
                      <li key={ago} title={label} className={cn("min-w-0 flex-1 rounded-sm", bar[state], ago >= 45 && "hidden @lg:block")}>
                        <span className="sr-only">{label}</span>
                      </li>
                    );
                  })}
                </ol>
                <p className="flex justify-between text-xs text-muted">
                  <span><span className="@lg:hidden">45</span><span className="hidden @lg:inline">{DAYS}</span> days ago</span>
                  <span className="tabular-nums">{uptime(s)}% uptime</span>
                  <span>Today</span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="status-history" className="grid gap-3">
          <h3 id="status-history" className="text-lg font-semibold">Incident history</h3>
          <ul className="grid gap-3">
            {incidents.map((inc) => (
              <li key={inc.id} className="vx-glass grid gap-4 rounded-panel border border-card-border bg-card p-4 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-semibold">{inc.title}</h4>
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <Badge variant={inc.open ? "warning" : "success"}>{inc.open ? "Open" : "Resolved"}</Badge>
                    <time>{inc.date}</time>
                  </span>
                </div>
                <Timeline items={inc.updates.map((u) => ({ title: u.state, time: u.time, body: u.text, tone: u.tone }))} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="status-subscribe" className="vx-glass grid gap-3 rounded-panel border border-card-border bg-card p-6 shadow-card">
          <div className="grid gap-1">
            <h3 id="status-subscribe" className="text-lg font-semibold">Get updates by email</h3>
            <p className="text-sm text-muted">We email you when an incident opens, changes or closes.</p>
          </div>
          {subscribed ? (
            <p role="status" className="rounded-input bg-success-wash px-3 py-3 text-sm text-success-wash-ink">Subscribed. Updates go to {subscribed}.</p>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); subscribe(); }} className="grid gap-2 @lg:grid-cols-[minmax(0,1fr)_auto] @lg:items-start">
              <Field label="Email" error={error}>
                <Input type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (error) setError(undefined); }} />
              </Field>
              {/* plankui-allow S2: the label's height plus its gap, so the button lines up with the field */}
              <Button type="submit" className="@lg:mt-7">Subscribe</Button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
