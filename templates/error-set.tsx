"use client";

import * as React from "react";
import { ArrowLeftIcon, ClockIcon, CompassIcon, LinkIcon, LockIcon, RefreshCwIcon, ServerIcon, WifiOffIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Link } from "@/components/ui/link";
import { NativeSelect } from "@/components/ui/native-select";
import { SearchField } from "@/components/ui/search-field";

const pages = {
  "404": { icon: CompassIcon, name: "404, not found", title: "This page is not here", text: "The link may be old, or a letter is missing. Search for it, or start from one of these." },
  "403": { icon: LockIcon, name: "403, no access", title: "You need an invitation", text: "You are signed in as mira@halyard.example, and this workspace does not know that address." },
  "410": { icon: LinkIcon, name: "410, link expired", title: "This link has run out", text: "Links to sign in work once, for 15 minutes. Ask for a new one and it is with you in a moment." },
  "429": { icon: ClockIcon, name: "429, too many tries", title: "One moment, please", text: "You asked a lot in a short time. You can go on when the clock is at zero." },
  "500": { icon: ServerIcon, name: "500, our fault", title: "Something broke on our side", text: "It is not you, and nothing you typed is lost. We have been told already." },
  offline: { icon: WifiOffIcon, name: "Offline", title: "You are not connected", text: "Check your connection. This page comes back by itself when you are online." },
} as const;
type Code = keyof typeof pages;
const places = [["Status pages", "#pages"], ["Alerts", "#alerts"], ["Help", "#help"], ["Billing", "#billing"]];

function Wait({ onDone }: { onDone: () => void }) {
  const [left, setLeft] = React.useState(20);
  React.useEffect(() => { if (!left) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  return <Button size="lg" disabled={left > 0} onClick={onDone}>{left ? <span className="tabular-nums">Go on in {left} s</span> : "Go on"}</Button>;
}

/** Every page people see when something goes wrong, in one look. `hideNav` drops the bar that switches between them. */
export default function ErrorSetTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [code, setCode] = React.useState<Code>("404");
  const [q, setQ] = React.useState("");
  const [said, setSaid] = React.useState("");
  const title = React.useRef<HTMLHeadingElement>(null);
  const page = pages[code];
  const Icon = page.icon;
  const say = (t: string) => setSaid(t);
  const found = places.filter(([n]) => n.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="@container flex min-h-dvh flex-col bg-paper text-ink">
      <header className="flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="font-semibold">Halyard</p>
        {/* Only for this preview: in your app, the server decides which page shows. */}
        {!hideNav && <NativeSelect aria-label="Which page" size="sm" className="w-48" value={code} onChange={(e) => { setCode(e.target.value as Code); setQ(""); setSaid(""); requestAnimationFrame(() => title.current?.focus()); }}>{Object.entries(pages).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</NativeSelect>}
      </header>
      <main key={code} className="vx-fade-up mx-auto my-auto grid w-full max-w-5xl items-center gap-12 px-6 py-16 @3xl:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid max-w-lg gap-8">
          <div className="grid gap-4">
            <h1 ref={title} tabIndex={-1} className="text-balance font-display text-[clamp(2.25rem,5cqi,3.75rem)] font-semibold leading-tight tracking-tight outline-none">{page.title}</h1>
            <p className="text-pretty text-lg text-ink-2">{page.text}</p>
          </div>
          {code === "404" && <div className="grid gap-4"><SearchField value={q} onValueChange={setQ} aria-label="Search Halyard" placeholder="Search Halyard" /><ul className="grid grid-cols-2 gap-x-8">{found.map(([n, href]) => <li key={n} className="border-t border-rule py-3"><Link href={href} tone="text">{n}</Link></li>)}{!found.length && <li className="col-span-2 border-t border-rule py-3 text-sm text-muted">Nothing by that name. Try another word.</li>}</ul></div>}
          <div className="flex flex-wrap items-center gap-3">
            {code === "404" && <Button size="lg" variant="outline" onClick={() => say("Went back.")}><ArrowLeftIcon className="rtl:rotate-180" /> Go back</Button>}
            {code === "403" && <><Button size="lg" onClick={() => say("We asked the owner. You get an email when they answer.")}>Ask for access</Button><Button size="lg" variant="outline" onClick={() => say("Signed out.")}>Use another account</Button></>}
            {code === "410" && <Button size="lg" onClick={() => say("A new link is on its way to mira@halyard.example.")}>Send a new link</Button>}
            {code === "429" && <Wait onDone={() => say("You can go on.")} />}
            {(code === "500" || code === "offline") && <Button size="lg" onClick={() => say("Tried again. Still no luck.")}><RefreshCwIcon /> Try again</Button>}
            {code === "500" && <Link href="#status">See our status page</Link>}
          </div>
          {code === "500" && <p className="flex items-center gap-2 text-sm text-muted">Writing to us? Add this number: <span className="font-mono text-ink">7f3a-91c2</span><CopyButton value="7f3a-91c2" label="Copy the number" /></p>}
          <p role="status" className="min-h-6 text-sm text-muted">{said}</p>
        </div>
        <div aria-hidden className="hidden size-72 place-items-center rounded-shell bg-accent-wash text-accent-wash-ink @3xl:grid"><Icon className="size-24" strokeWidth={1} /></div>
      </main>
    </div>
  );
}
