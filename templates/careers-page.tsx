"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { CareersList, type OpenRole } from "@/components/ui/careers-list";
import { FaqSection } from "@/components/ui/faq-section";
import { Link } from "@/components/ui/link";

// A made-up company. Load the roles from your hiring tool.
const roles: OpenRole[] = [
  { id: "design", title: "Product designer", team: "Design", place: "Lisbon", type: "Full time", pay: "€52,000 to €64,000", href: "#design" },
  { id: "writer", title: "Writer for the help pages", team: "Design", place: "Remote in Europe", type: "Half time", pay: "€24,000 to €28,000", href: "#writer" },
  { id: "mobile", title: "Mobile engineer", team: "Engineering", place: "Remote in Europe", type: "Full time", pay: "€68,000 to €82,000", href: "#mobile" },
  { id: "database", title: "Database engineer", team: "Engineering", place: "Lisbon", type: "Full time", pay: "€68,000 to €82,000", href: "#database" },
  { id: "support", title: "Customer support, evenings", team: "Support", place: "Porto", type: "Full time", pay: "€31,000 to €36,000", href: "#support" },
  { id: "lead", title: "Support lead", team: "Support", place: "Porto", type: "Full time", pay: "€44,000 to €52,000", href: "#lead" },
];
const offers = [
  ["Pay you can see", "Every role shows its range, and two people in the same job earn the same."],
  ["Thirty days off", "And everyone is off in the last week of December, so nothing piles up."],
  ["Four long mornings", "No meetings before noon from Monday to Thursday."],
  ["A desk of your own", "€900 for your room at home, or a place at one of two offices."],
];
const steps = [
  ["You write to us", "A CV and three lines are enough. A person reads each one, and you hear back within a week."],
  ["We talk for half an hour", "With the person you would work for. You ask as much as we do."],
  ["You show us how you work", "A small task from our real week, two hours at most, and we pay for it."],
  ["You meet the team", "Then we say yes or no within two days, and why."],
];

/** `hideNav` drops the page header when a host page already provides one. */
export default function CareersPageTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const list = React.useRef<HTMLDivElement>(null);
  return (
    <div className="@container min-h-full bg-paper text-ink">
      {!hideNav && <header className="mx-auto flex max-w-6xl items-center justify-between p-6"><p className="font-semibold">Halyard</p><nav aria-label="Pages" className="flex gap-6 text-sm"><a href="#product" className="text-ink-2 hover:text-ink">Product</a><a href="#careers" aria-current="page" className="font-medium">Careers</a></nav></header>}
      <main className="mx-auto grid max-w-6xl gap-24 px-6 pb-24 pt-8">
        <section aria-labelledby="careers-title" className="grid gap-12">
          <div className="grid items-end gap-8 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <h1 id="careers-title" className="text-balance font-display text-[clamp(2.25rem,6cqi,4.5rem)] font-semibold leading-none tracking-tight">Help shops tell people when things break</h1>
            <div className="grid justify-items-start gap-6"><p className="text-pretty text-lg text-ink-2">We are 34 people in Lisbon, Porto and at home. We make status pages, and we like it when nobody needs them.</p><Button size="lg" onClick={() => list.current?.scrollIntoView({ behavior: "smooth" })}>See {roles.length} open roles</Button></div>
          </div>
          <img src="/demo/noon.jpg" alt="The coast near our Porto office at noon" className="aspect-[21/9] w-full rounded-shell object-cover" />
        </section>
        <section aria-labelledby="offer-title" className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 id="offer-title" className="text-3xl font-semibold tracking-tight">What you get</h2>
          <dl className="grid gap-x-12 gap-y-8 @xl:grid-cols-2">{offers.map(([t, d]) => <div key={t} className="grid content-start gap-2 border-t border-rule pt-4"><dt className="font-semibold">{t}</dt><dd className="text-pretty text-ink-2">{d}</dd></div>)}</dl>
        </section>
        <div ref={list} id="roles" className="scroll-mt-8"><CareersList title="Open roles" roles={roles} empty={<>Nothing is open right now. Write to <Link href="mailto:people@halyard.example">people@halyard.example</Link> anyway.</>} /></div>
        <section aria-labelledby="steps-title" className="grid gap-8 rounded-shell bg-paper-2 p-6 @3xl:p-12">
          <h2 id="steps-title" className="text-3xl font-semibold tracking-tight">How we hire</h2>
          <ol className="grid gap-8 @xl:grid-cols-2 @4xl:grid-cols-4">{steps.map(([t, d]) => <li key={t} className="grid content-start gap-2"><h3 className="font-semibold">{t}</h3><p className="text-sm text-ink-2">{d}</p></li>)}</ol>
        </section>
        <FaqSection title="Before you write" items={[
          { question: "Can I work from another country?", answer: "From anywhere in Europe for the remote roles. We need a few hours each day at the same time." },
          { question: "Do I need a degree?", answer: "No. We look at what you have made and how you explain it." },
          { question: "What happens to my CV?", answer: "We keep it for six months, then delete it. Ask, and we delete it today." },
        ]} />
      </main>
    </div>
  );
}
