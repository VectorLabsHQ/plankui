"use client";

import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, MenuIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

interface Part { heading: string; text: string; code?: { code: string; filename: string } }
interface Page { id: string; title: string; lead: string; parts: Part[] }
interface Group { name: string; pages: Page[] }

const groups: Group[] = [
  {
    name: "Get started",
    pages: [
      { id: "intro", title: "Introduction", lead: "Halyard watches your services and tells people when something breaks.", parts: [
        { heading: "What Halyard does", text: "It checks a URL, a port or a heartbeat on a schedule. When a check fails, it opens an incident and updates your status page." },
        { heading: "Who it is for", text: "Teams that run a product with users who need to know when it is down." },
      ] },
      { id: "install", title: "Install the CLI", lead: "The CLI adds checks from your terminal or a CI job.", parts: [
        { heading: "Install", text: "Install it with npm. It needs Node 20 or later.", code: { filename: "Terminal", code: "npm install -g @halyard/cli\nhalyard login" } },
        { heading: "Check it works", text: "Run the version command. It prints the version and the account you are signed in to.", code: { filename: "Terminal", code: "halyard --version" } },
      ] },
    ],
  },
  {
    name: "Checks",
    pages: [
      { id: "http", title: "HTTP checks", lead: "An HTTP check requests a URL and passes when the answer is what you expect.", parts: [
        { heading: "Add a check", text: "Give it a name, a URL and how often to run. Halyard runs it from three regions.", code: { filename: "halyard.config.ts", code: 'export default {\n  checks: [\n    { name: "API", url: "https://api.halyard.example/health", every: "30s" },\n  ],\n};' } },
        { heading: "Expected answers", text: "By default any 2xx status passes. Set expect to match a status or a piece of the body." },
        { heading: "Timeouts", text: "A check fails when no answer arrives within 10 seconds. Change it with timeout." },
      ] },
      { id: "heartbeat", title: "Heartbeats", lead: "A heartbeat passes when your scheduled job pings Halyard on time.", parts: [
        { heading: "Send a ping", text: "Call the ping URL at the end of your job.", code: { filename: "Terminal", code: "curl -fsS https://ping.halyard.example/hb_7f2c" } },
        { heading: "Grace period", text: "Set how late a ping may be before Halyard opens an incident." },
      ] },
    ],
  },
  {
    name: "Status pages",
    pages: [
      { id: "domain", title: "Custom domain", lead: "Serve your status page from a domain you own.", parts: [
        { heading: "Add a CNAME record", text: "Point status.yourdomain at pages.halyard.example. Certificates are issued once the record resolves." },
        { heading: "Check the record", text: "Settings shows the record we see and whether it matches." },
      ] },
    ],
  },
];
const flat = groups.flatMap((g) => g.pages);
const anchor = (page: string, i: number) => `docs-${page}-${i}`;

/** `hideNav` drops the page header when a host page already provides one. */
export default function DocsPageTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [current, setCurrent] = useState("http");
  const [sheet, setSheet] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => Object.fromEntries(groups.map((g) => [g.name, true])));
  const index = flat.findIndex((p) => p.id === current);
  const page = flat[index];
  const prev = flat[index - 1];
  const next = flat[index + 1];
  const go = (id: string) => { setCurrent(id); setSheet(false); };

  const nav = (
    <nav aria-label="Documentation" className="grid content-start gap-3">
      {groups.map((g) => (
        <Collapsible key={g.name} open={openGroups[g.name]} onOpenChange={(o) => setOpenGroups((s) => ({ ...s, [g.name]: o }))}>
          <CollapsibleTrigger className="w-full justify-between px-2 py-1">{g.name}</CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-1 grid gap-1">
              {g.pages.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => go(p.id)}
                    aria-current={p.id === current ? "page" : undefined}
                    className={cn(
                      "w-full rounded-input px-2 py-2 text-start text-sm text-muted hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus",
                      "aria-[current=page]:bg-accent-wash aria-[current=page]:font-medium aria-[current=page]:text-accent-wash-ink",
                    )}
                  >
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </nav>
  );

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-6xl content-start gap-4 p-4 @xl:p-6">
        {!hideNav && (
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
            <h2 className="text-xl">Halyard docs</h2>
            <Button variant="outline" size="sm" onClick={() => setSheet(true)} className="@4xl:hidden"><MenuIcon /> Menu</Button>
          </header>
        )}
        {hideNav && <Button variant="outline" size="sm" onClick={() => setSheet(true)} className="w-fit @4xl:hidden"><MenuIcon /> Menu</Button>}

        <div className="grid gap-8 @4xl:grid-cols-[220px_minmax(0,1fr)] @6xl:grid-cols-[220px_minmax(0,1fr)_180px]">
          <aside className="hidden @4xl:block">{nav}</aside>

          <article className="grid min-w-0 max-w-prose content-start gap-6">
            <header className="grid gap-2">
              <p className="text-sm text-muted">{groups.find((g) => g.pages.includes(page))!.name}</p>
              <h3 className="text-2xl font-semibold leading-tight">{page.title}</h3>
              <p className="text-ink-2">{page.lead}</p>
            </header>
            {page.parts.map((part, i) => (
              <section key={part.heading} id={anchor(page.id, i)} aria-labelledby={`${anchor(page.id, i)}-h`} className="grid scroll-mt-4 gap-3">
                <h4 id={`${anchor(page.id, i)}-h`} className="text-lg font-semibold">{part.heading}</h4>
                <p className="text-ink-2">{part.text}</p>
                {part.code && <CodeBlock code={part.code.code} filename={part.code.filename} syntax={part.code.filename.endsWith(".ts")} />}
              </section>
            ))}
            <nav aria-label="Previous and next" className="grid gap-3 border-t border-rule pt-6 @lg:grid-cols-2">
              {prev ? (
                <Button variant="outline" onClick={() => setCurrent(prev.id)} className="h-auto justify-start py-3"><ArrowLeftIcon className="rtl:rotate-180" /> <span className="grid text-start"><span className="text-xs text-muted">Previous</span>{prev.title}</span></Button>
              ) : <span />}
              {next && (
                <Button variant="outline" onClick={() => setCurrent(next.id)} className="h-auto justify-end py-3 @lg:col-start-2"><span className="grid text-end"><span className="text-xs text-muted">Next</span>{next.title}</span> <ArrowRightIcon className="rtl:rotate-180" /></Button>
              )}
            </nav>
          </article>

          <nav aria-label="On this page" className="hidden content-start gap-2 self-start text-sm @6xl:sticky @6xl:top-4 @6xl:grid">
            <p className="font-medium">On this page</p>
            <ul className="grid gap-2 border-s border-rule ps-3">
              {page.parts.map((p, i) => <li key={p.heading}><a href={`#${anchor(page.id, i)}`} className="text-muted no-underline hover:text-ink">{p.heading}</a></li>)}
            </ul>
          </nav>
        </div>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Halyard docs</SheetTitle>
            <SheetDescription>Pick a page to read.</SheetDescription>
          </SheetHeader>
          {nav}
        </SheetContent>
      </Sheet>
    </div>
  );
}
