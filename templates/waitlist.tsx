"use client";

import { useState } from "react";
import { BellIcon, CheckCircleIcon, ClockIcon, ShieldIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";

const facts = [
  { icon: <ClockIcon />, title: "Opening in spring", text: "We let people in a few hundred at a time, in the order they joined." },
  { icon: <BellIcon />, title: "One email, no newsletter", text: "We write once, when your place opens. Nothing else." },
  { icon: <ShieldIcon />, title: "Leave any time", text: "Every email has a link that takes you off the list at once." },
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** `hideNav` drops the page header when a host page already provides one. */
export default function WaitlistTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [joined, setJoined] = useState<string | null>(null);

  const submit = () => {
    const value = email.trim();
    if (!value) return setError("Enter your email address.");
    if (!EMAIL.test(value)) return setError("That email address is missing something. Check the @ and the part after it.");
    setError(undefined);
    // The template sends nothing; post `value` to your own waitlist endpoint here.
    setJoined(value);
  };

  return (
    <div className="@container grid grid-cols-[minmax(0,1fr)] min-h-full bg-paper text-ink">
      <main className="mx-auto grid w-full max-w-3xl content-center gap-10 p-4 py-12 @xl:p-8">
        <section aria-labelledby="waitlist-title" className="grid justify-items-center gap-6 text-center">
          {!hideNav && <Badge variant="accent">Halyard private pages</Badge>}
          <h2 id="waitlist-title" className="text-[clamp(1.875rem,5cqi,3rem)] leading-tight">Status pages only your team can see</h2>
          <p className="max-w-md text-ink-2">Track internal tools on a page behind sign-in, with the same checks and alerts as your public one.</p>

          {joined ? (
            <p role="status" className="flex items-center gap-2 rounded-input bg-success-wash px-4 py-3 text-sm text-success-wash-ink">
              <CheckCircleIcon className="size-4 shrink-0" /> You are on the list. We will write to {joined} when your place opens.
            </p>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid w-full max-w-md gap-2 text-start @lg:grid-cols-[minmax(0,1fr)_auto] @lg:items-start">
              <Field label="Work email" error={error} className="@lg:[&>label]:sr-only">
                <Input type="email" autoComplete="email" inputSize="lg" placeholder="you@company.example" value={email} onChange={(e) => { setEmail(e.target.value); if (error) setError(undefined); }} />
              </Field>
              <Button type="submit" size="lg">Join the waitlist</Button>
            </form>
          )}
        </section>

        <ul className="grid gap-3 @2xl:grid-cols-3">
          {facts.map((f) => (
            <li key={f.title} className="grid content-start gap-2 rounded-panel border border-card-border bg-card p-4 shadow-card vx-glass">
              <span aria-hidden className="grid size-8 place-items-center rounded-input bg-accent-wash text-accent-wash-ink [&_svg]:size-4">{f.icon}</span>
              <h3 className="text-base font-semibold">{f.title}</h3>
              <p className="text-sm text-muted">{f.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
