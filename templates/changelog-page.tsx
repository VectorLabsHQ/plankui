"use client";

import { useState } from "react";
import { HistoryIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";

type Kind = "New" | "Improved" | "Fixed";
interface Change { kind: Kind; text: string }
interface Release { version: string; date: string; title: string; changes: Change[] }
const releases: Release[] = [
  { version: "4.2", date: "18 December 2026", title: "Incident templates", changes: [
    { kind: "New", text: "Write incident updates ahead of time and pick one when an incident opens." },
    { kind: "Improved", text: "The incident page loads about twice as fast on long incidents." },
    { kind: "Fixed", text: "Times in email alerts now follow the reader's time zone." },
  ] },
  { version: "4.1", date: "4 December 2026", title: "Grouped alerts", changes: [
    { kind: "New", text: "Checks that fail together open one incident instead of one each." },
    { kind: "Fixed", text: "The incident.resolved webhook no longer fires twice." },
  ] },
  { version: "4.0", date: "20 November 2026", title: "On-call rotas", changes: [
    { kind: "New", text: "Weekly rotas with hand-over times and shift swaps." },
    { kind: "Improved", text: "Alert settings moved into one page per service." },
    { kind: "Improved", text: "Status pages show the next scheduled maintenance." },
  ] },
  { version: "3.9", date: "6 November 2026", title: "Smaller fixes", changes: [
    { kind: "Fixed", text: "Heartbeat checks no longer fail during the grace period." },
    { kind: "Fixed", text: "Custom domains with capital letters now verify." },
  ] },
];
const tone: Record<Kind, "accent" | "success" | "warning"> = { New: "accent", Improved: "success", Fixed: "warning" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** `hideNav` drops the page header when a host page already provides one. */
export default function ChangelogPageTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [kind, setKind] = useState("All");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [signedUp, setSignedUp] = useState<string | null>(null);

  const shown = releases
    .map((r) => ({ ...r, changes: r.changes.filter((c) => kind === "All" || c.kind === kind) }))
    .filter((r) => r.changes.length > 0);

  const signUp = () => {
    const value = email.trim();
    if (!EMAIL.test(value)) return setError("Enter an email address like name@company.example.");
    setError(undefined);
    // The template sends nothing; post `value` to your own mailing list here.
    setSignedUp(value);
  };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-4xl content-start gap-8 p-4 @xl:p-8">
        {!hideNav && (
          <header className="grid gap-1">
            <h2 className="text-xl">What's new in Halyard</h2>
            <p className="text-sm text-muted">Every release, newest first.</p>
          </header>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented size="sm" aria-label="Type of change" value={kind} onValueChange={setKind} options={["All", "New", "Improved", "Fixed"].map((k) => ({ value: k, label: k }))} />
          <p aria-live="polite" className="text-sm text-muted">{shown.reduce((n, r) => n + r.changes.length, 0)} changes in {shown.length} releases</p>
        </div>

        {shown.length === 0 ? (
          <EmptyState icon={<HistoryIcon />} title="No changes of this type" description="Try another type." action={<Button variant="secondary" size="sm" onClick={() => setKind("All")}>Show all changes</Button>} className="py-14" />
        ) : (
          <ol className="grid gap-8">
            {shown.map((r) => (
              <li key={r.version} className="grid gap-3 @2xl:grid-cols-[160px_minmax(0,1fr)] @2xl:gap-8">
                <p className="grid content-start gap-1 text-sm @2xl:sticky @2xl:top-4 @2xl:self-start">
                  <time className="font-medium text-ink">{r.date}</time>
                  <span className="text-muted tabular-nums">Version {r.version}</span>
                </p>
                <article className="vx-glass grid gap-3 rounded-panel border border-card-border bg-card p-6 shadow-card">
                  <h3 className="text-lg font-semibold">{r.title}</h3>
                  <ul className="grid gap-3">
                    {r.changes.map((c) => (
                      <li key={c.text} className="grid grid-cols-[72px_minmax(0,1fr)] items-baseline gap-3 text-sm text-ink-2">
                        <Badge variant={tone[c.kind]} className="w-fit">{c.kind}</Badge>
                        <span>{c.text}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        )}

        <section aria-labelledby="changelog-signup" className="vx-glass grid gap-3 rounded-panel border border-card-border bg-card p-6 shadow-card">
          <div className="grid gap-1">
            <h3 id="changelog-signup" className="text-lg font-semibold">Get each release by email</h3>
            <p className="text-sm text-muted">One short email per release. Leave with one click.</p>
          </div>
          {signedUp ? (
            <p role="status" className="rounded-input bg-success-wash px-3 py-3 text-sm text-success-wash-ink">Done. Release notes go to {signedUp}.</p>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); signUp(); }} className="grid gap-2 @lg:grid-cols-[minmax(0,1fr)_auto] @lg:items-start">
              <Field label="Email" error={error}>
                <Input type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (error) setError(undefined); }} />
              </Field>
              {/* plankui-allow S2: the label's height plus its gap, so the button lines up with the field */}
              <Button type="submit" className="@lg:mt-7">Sign up</Button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
