"use client";

import * as React from "react";
import { ArrowLeftIcon, ChevronRightIcon, CreditCardIcon, KeyRoundIcon, MailIcon, PackageIcon, RocketIcon, SettingsIcon, ThumbsDownIcon, ThumbsUpIcon, UsersIcon } from "@plankui/icons";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";

const topics = [
  { id: "start", name: "Getting started", text: "Set up your shop and send a first order", icon: RocketIcon },
  { id: "orders", name: "Orders and delivery", text: "Labels, tracking, returns and refunds", icon: PackageIcon },
  { id: "billing", name: "Plans and billing", text: "Invoices, cards and changing your plan", icon: CreditCardIcon },
  { id: "team", name: "Your team", text: "Invite people and choose what they can do", icon: UsersIcon },
  { id: "security", name: "Sign-in and security", text: "Passwords, two-step codes and sessions", icon: KeyRoundIcon },
  { id: "settings", name: "Shop settings", text: "Opening hours, taxes and languages", icon: SettingsIcon },
];
// Sample articles. Load your own from a CMS or Markdown files.
const articles = [
  { id: "first-order", topic: "start", title: "Send your first order", steps: ["Open Orders and choose New order.", "Pick a customer, or add one with a name and an address.", "Add the products and check the total.", "Choose Create label. The label opens as a PDF, ready to print."], note: "You can change an order until its label is printed." },
  { id: "import", topic: "start", title: "Bring products over from another shop", steps: ["Export your products as a CSV file from the other shop.", "Open Products, then Import, and pick the file.", "Match the columns. We fill in the ones we recognise.", "Check the preview, then choose Import."], note: "Pictures come along when the file holds their addresses." },
  { id: "return", topic: "orders", title: "Accept a return", steps: ["Open the order and choose Start return.", "Tick the items that come back.", "Send the customer their return label.", "Choose Refund when the parcel arrives."], note: "Refunds reach a card within five working days." },
  { id: "late", topic: "orders", title: "When a parcel is late", steps: ["Open the order and look at the last scan.", "If it is more than three days old, choose Ask the carrier.", "We tell you and the customer as soon as they answer."], note: "Most late parcels are found within two days." },
  { id: "invoice", topic: "billing", title: "Download an invoice", steps: ["Open Settings, then Billing.", "Find the month under Invoices.", "Choose Download."], note: "Only owners and admins can see invoices." },
  { id: "plan", topic: "billing", title: "Change or cancel your plan", steps: ["Open Settings, then Billing.", "Choose Change plan and pick another, or Cancel plan at the bottom.", "Confirm. Your plan stays active until the end of the month you paid for."], note: "Your data stays for 90 days after you cancel." },
  { id: "invite", topic: "team", title: "Invite someone to your shop", steps: ["Open Settings, then Team.", "Enter their email address and pick a role.", "Choose Send invite."], note: "An invite works for seven days." },
  { id: "two-step", topic: "security", title: "Turn on two-step sign-in", steps: ["Open your profile, then Security.", "Choose Turn on beside Two-step sign-in.", "Scan the code with your authenticator app.", "Enter the six digits, then save your recovery codes."], note: "Keep the recovery codes somewhere other than your phone." },
  { id: "hours", topic: "settings", title: "Set your opening hours", steps: ["Open Settings, then Shop.", "Switch on each day you are open and set the times.", "Choose Save."], note: "Customers see the hours on your contact page." },
];
type Article = (typeof articles)[number];

/** `hideNav` drops the page header when a host page already provides one. */
export default function HelpCenterTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [q, setQ] = React.useState("");
  const [topic, setTopic] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState<Article | null>(null);
  const [vote, setVote] = React.useState<Record<string, "yes" | "no">>({});
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = articles.filter((a) => words.every((w) => `${a.title} ${a.steps.join(" ")}`.toLowerCase().includes(w)));
  const inTopic = topics.find((t) => t.id === topic);
  const go = (t: string | null, a: Article | null) => { moved.current = true; setTopic(t); setOpen(a); setQ(""); };

  // Moves keyboard and screen reader to the new page, as a real page load would.
  React.useEffect(() => { if (moved.current) heading.current?.focus(); moved.current = false; }, [topic, open]);

  const list = (items: Article[]) => (
    <ul className="divide-y divide-rule overflow-hidden rounded-card border border-card-border bg-card shadow-card">
      {items.map((a) => (
        <li key={a.id}>
          <button type="button" onClick={() => go(a.topic, a)} className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-start font-medium hover:bg-paper-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
            <span className="grid gap-1">{a.title}{words.length > 0 && <span className="text-sm font-normal text-muted">{topics.find((t) => t.id === a.topic)?.name}</span>}</span>
            <ChevronRightIcon className="size-4 shrink-0 text-muted rtl:rotate-180" />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="@container min-h-full bg-paper text-ink">
      {!hideNav && (
        <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 @3xl:px-8">
          <button type="button" onClick={() => go(null, null)} className="rounded-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">Halyard Help</button>
          <Button asChild variant="secondary" size="sm"><a href="mailto:help@halyard.example"><MailIcon /> Email us</a></Button>
        </header>
      )}
      <main className="mx-auto grid max-w-5xl gap-12 px-4 pb-24 pt-8 @3xl:px-8 @3xl:pt-12">
        {(inTopic || open) && !words.length ? (
          <div className="grid gap-8">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink asChild><button type="button" onClick={() => go(null, null)}>Help</button></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                {open ? <><BreadcrumbItem><BreadcrumbLink asChild><button type="button" onClick={() => go(open.topic, null)}>{inTopic?.name}</button></BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{open.title}</BreadcrumbPage></BreadcrumbItem></> : <BreadcrumbItem><BreadcrumbPage>{inTopic?.name}</BreadcrumbPage></BreadcrumbItem>}
              </BreadcrumbList>
            </Breadcrumb>
            {open ? (
              <div className="grid gap-12 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
                <article className="grid content-start gap-8">
                  <h1 ref={heading} tabIndex={-1} className="text-balance text-3xl font-semibold tracking-tight outline-none">{open.title}</h1>
                  <ol className="grid gap-4">
                    {open.steps.map((s, i) => <li key={s} className="flex gap-4"><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-paper-3 text-sm font-semibold tabular-nums">{i + 1}</span><span className="max-w-prose pt-1 leading-relaxed text-ink-2">{s}</span></li>)}
                  </ol>
                  <p className="max-w-prose rounded-card bg-accent-wash p-4 text-sm text-accent-wash-ink">{open.note}</p>
                  <div className="flex min-h-9 flex-wrap items-center gap-3 border-t border-rule pt-6">
                    {vote[open.id] ? <p role="status" className="text-sm text-muted">{vote[open.id] === "yes" ? "Thanks. Good to know it helped." : "Thanks. We will look at this article again."}</p> : (
                      <><p className="text-sm font-medium">Did this help?</p>
                        <Button size="sm" variant="secondary" onClick={() => setVote((v) => ({ ...v, [open.id]: "yes" }))}><ThumbsUpIcon /> Yes</Button>
                        <Button size="sm" variant="secondary" onClick={() => setVote((v) => ({ ...v, [open.id]: "no" }))}><ThumbsDownIcon /> No</Button></>
                    )}
                  </div>
                </article>
                <aside aria-labelledby="help-more" className="grid content-start gap-3">
                  <h2 id="help-more" className="text-sm font-semibold">More in {inTopic?.name}</h2>
                  <ul className="grid gap-2 text-sm">
                    {articles.filter((a) => a.topic === open.topic && a.id !== open.id).map((a) => <li key={a.id}><button type="button" onClick={() => go(a.topic, a)} className="rounded-sm text-start text-ink-2 underline decoration-rule-2 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-focus">{a.title}</button></li>)}
                    <li><Button size="sm" variant="ghost" className="-ms-3" onClick={() => go(open.topic, null)}><ArrowLeftIcon className="rtl:rotate-180" /> All in this topic</Button></li>
                  </ul>
                </aside>
              </div>
            ) : (
              <div className="grid gap-6"><h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none">{inTopic?.name}</h1>{list(articles.filter((a) => a.topic === topic))}</div>
            )}
          </div>
        ) : (
          <>
            <div className="grid justify-items-center gap-6 text-center">
              <h1 ref={heading} tabIndex={-1} className="text-balance text-3xl font-semibold tracking-tight outline-none @3xl:text-4xl">How can we help?</h1>
              <SearchField size="lg" aria-label="Search help" placeholder="Search, for example “refund”" value={q} onValueChange={setQ} className="w-full max-w-xl text-start" />
            </div>
            {words.length ? (
              <section aria-label="Results" className="grid gap-4">
                <p role="status" className="text-sm text-muted">{found.length === 1 ? "1 article" : `${found.length} articles`}</p>
                {found.length ? list(found) : <div className="grid justify-items-center gap-4 rounded-card border border-card-border bg-card p-8 text-center shadow-card"><p className="text-ink-2">Nothing matches “{q}”. Try fewer words, or ask us.</p><Button asChild variant="secondary"><a href="mailto:help@halyard.example">Email us</a></Button></div>}
              </section>
            ) : (
              <>
                <ul className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
                  {topics.map(({ id, name, text, icon: Icon }) => (
                    <li key={id}>
                      <button type="button" onClick={() => go(id, null)} className="grid h-full w-full content-start gap-3 rounded-card border border-card-border bg-card p-6 text-start shadow-card hover:border-rule-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                        <Icon className="size-6 text-accent" />
                        <span className="grid gap-1"><span className="font-semibold">{name}</span><span className="text-sm text-muted">{text}</span></span>
                        <span className="text-sm tabular-nums text-muted">{articles.filter((a) => a.topic === id).length === 1 ? "1 article" : `${articles.filter((a) => a.topic === id).length} articles`}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <section aria-labelledby="help-often" className="grid gap-4"><h2 id="help-often" className="text-lg font-semibold">Often read</h2>{list(articles.filter((a) => ["first-order", "return", "plan", "two-step"].includes(a.id)))}</section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
