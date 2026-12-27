"use client";

import { useState } from "react";
import { CheckIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FaqSection } from "@/components/ui/faq-section";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";

interface Plan { id: string; name: string; monthly: number; blurb: string; cta: string; featured?: boolean; features: string[] }
const plans: Plan[] = [
  { id: "free", name: "Free", monthly: 0, blurb: "For a side project or a first status page.", cta: "Start free", features: ["3 services", "Checks every 5 minutes", "One status page", "Email alerts"] },
  { id: "team", name: "Team", monthly: 29, blurb: "For a product with paying customers.", cta: "Choose Team", featured: true, features: ["25 services", "Checks every 30 seconds", "Your own domain", "1,000 email subscribers", "On-call rotas"] },
  { id: "scale", name: "Scale", monthly: 99, blurb: "For several products and private pages.", cta: "Choose Scale", features: ["Unlimited services", "Checks every 10 seconds", "Private status pages", "Single sign-on", "Priority support"] },
];
// Yearly billing takes two months off.
const price = (p: Plan, yearly: boolean) => (yearly ? Math.round((p.monthly * 10) / 12) : p.monthly);

/** `hideNav` drops the page header when a host page already provides one. */
export default function PricingTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [period, setPeriod] = useState("monthly");
  const [chosen, setChosen] = useState<string | null>(null);
  const yearly = period === "yearly";

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-5xl content-start gap-10 p-4 @xl:p-8">
        <header className="grid justify-items-center gap-4 text-center">
          {!hideNav && (
            <div className="grid gap-2">
              <h2 className="text-[clamp(1.5rem,3cqi,2.25rem)] leading-tight">Pay for what you watch</h2>
              <p className="mx-auto max-w-md text-ink-2">Every plan includes a public status page. Change or cancel at any time.</p>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Segmented aria-label="Billing period" value={period} onValueChange={setPeriod} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />
            <Badge variant="success">2 months free on yearly</Badge>
          </div>
        </header>

        <ul className="grid gap-3 @3xl:grid-cols-3">
          {plans.map((p) => (
            <li key={p.id} className={cn("vx-glass grid content-start gap-6 rounded-panel border bg-card p-6 shadow-card", p.featured ? "border-accent" : "border-card-border")}>
              <div className="grid gap-2">
                <h3 className="flex items-center gap-2 text-lg font-semibold">{p.name}{p.featured && <Badge variant="accent">Most picked</Badge>}</h3>
                <p className="text-sm text-muted @3xl:min-h-10">{p.blurb}</p>
              </div>
              <p className="flex items-baseline gap-2">
                <span className="text-4xl font-semibold tabular-nums tracking-tight">${price(p, yearly)}</span>
                <span className="text-sm text-muted">{p.monthly === 0 ? "for good" : yearly ? "a month, billed yearly" : "a month"}</span>
              </p>
              <Button variant={p.featured ? "primary" : "secondary"} onClick={() => setChosen(p.id)} aria-pressed={chosen === p.id}>
                {chosen === p.id ? "Selected" : p.cta}
              </Button>
              <ul className="grid gap-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2"><CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-success" /> {f}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="sr-only">{chosen ? `${plans.find((p) => p.id === chosen)!.name} plan selected` : ""}</p>

        <FaqSection
          title="Questions about billing"
          items={[
            { question: "Can I change plans later?", answer: "Yes. Upgrades start at once and we charge the difference for the days left. Downgrades start at the next renewal." },
            { question: "What counts as a service?", answer: "One thing we check: a URL, a port or a heartbeat from a scheduled job." },
            { question: "Do you offer refunds?", answer: "Within 14 days of a payment, in full, if you write to us." },
          ]}
        />
      </main>
    </div>
  );
}
