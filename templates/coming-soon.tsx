"use client";

import * as React from "react";
import { CalendarPlusIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { NumberTicker } from "@/components/ui/number-ticker";
import { ShareButton } from "@/components/ui/share-button";

/** Swap in your own day. This one is always 24 days ahead, so the preview never runs out. */
const opensIn = 24 * 86400000 + 5 * 3600000;

/** The days, hours, minutes and seconds left, never below zero. */
export function timeLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

/** A calendar file for the opening, which every calendar app can read. */
export function icsFor(title: string, start: Date, minutes = 60) {
  const t = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Corner Bakery//Opening//EN", "BEGIN:VEVENT", `UID:${t(start)}@corner-bakery.example`, `DTSTAMP:${t(new Date())}`, `DTSTART:${t(start)}`, `DTEND:${t(new Date(start.getTime() + minutes * 60000))}`, `SUMMARY:${title}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function ComingSoonTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [opens] = React.useState(() => new Date(Date.now() + opensIn));
  const [now, setNow] = React.useState(() => Date.now());
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [joined, setJoined] = React.useState(false);
  React.useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = timeLeft(opens.getTime() - now);
  const open = opens.getTime() <= now;
  const day = opens.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const calendar = () => {
    const url = URL.createObjectURL(new Blob([icsFor("Corner Bakery opens on Quay Street", opens)], { type: "text/calendar" }));
    Object.assign(document.createElement("a"), { href: url, download: "corner-bakery.ics" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="grid min-h-dvh @4xl:grid-cols-2">
        <div className="flex flex-col gap-12 p-6 @4xl:p-12">
          {!hideNav && <header className="flex items-center justify-between"><p className="font-semibold">Corner Bakery</p><ShareButton title="Corner Bakery opens on Quay Street">Tell a friend</ShareButton></header>}
          <main className="my-auto grid max-w-lg gap-8">
            <div className="grid gap-4">
              <h1 className="text-balance font-display text-[clamp(2.25rem,5cqi,3.75rem)] font-semibold leading-tight tracking-tight">Our second oven opens on Quay Street</h1>
              <p className="text-pretty text-lg text-ink-2">Bread from seven, coffee from eight. Come on {day} and the first loaf is on us.</p>
            </div>
            {open ? <p className="text-2xl font-semibold">We are open. Come in.</p> : (
              <dl aria-label={`${left.days} days until we open`} className="flex gap-6">
                {(["days", "hours", "minutes", "seconds"] as const).map((k) => <div key={k} aria-hidden className="flex flex-col-reverse gap-1"><dt className="text-sm text-muted">{k[0].toUpperCase() + k.slice(1)}</dt><dd className="font-display text-4xl font-semibold tracking-tight"><NumberTicker value={left[k]} format={{ minimumIntegerDigits: 2 }} /></dd></div>)}
              </dl>
            )}
            {joined ? <p role="status" className="rounded-card bg-success-wash p-4 text-sm font-medium text-success-wash-ink">Done. We write once, the evening before we open.</p> : (
              <form noValidate className="grid items-start gap-2 @lg:grid-cols-[minmax(0,1fr)_auto]" onSubmit={(e) => {
                e.preventDefault();
                if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter an email address, such as you@home.example.");
                // Send `email` to your own list here.
                setJoined(true);
              }}>
                <Field label="Email" error={error} className="@lg:[&>label]:sr-only"><Input type="email" inputSize="lg" autoComplete="email" placeholder="you@home.example" value={email} onChange={(e) => { setEmail(e.target.value); setError(undefined); }} /></Field>
                <Button type="submit" size="lg">Remind me</Button>
              </form>
            )}
            <Button variant="link" className="justify-self-start" onClick={calendar}><CalendarPlusIcon /> Put it in my calendar</Button>
          </main>
          <footer className="text-sm text-muted">Quay Street, Porto. Every day from 07:00 to 19:00.</footer>
        </div>
        <img src="/demo/morning.jpg" alt="Early morning by the water, near the new shop" className="h-64 w-full object-cover @4xl:h-full" />
      </div>
    </div>
  );
}
