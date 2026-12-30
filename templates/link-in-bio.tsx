"use client";

import * as React from "react";
import { ArrowRightIcon, CheckIcon, GlobeIcon, InstagramIcon, LinkIcon, MailIcon, YoutubeIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

// A sample person. Change the names, links and colours to your own.
const grounds = [
  { id: "sand", name: "Sand", page: "oklch(93% 0.035 85)", ink: "oklch(28% 0.03 70)", card: "oklch(98% 0.015 85)", mark: "oklch(66% 0.15 50)" },
  { id: "sea", name: "Sea", page: "oklch(33% 0.06 230)", ink: "oklch(97% 0.012 220)", card: "oklch(41% 0.065 230)", mark: "oklch(82% 0.12 190)" },
  { id: "moss", name: "Moss", page: "oklch(88% 0.05 135)", ink: "oklch(27% 0.045 145)", card: "oklch(95% 0.028 135)", mark: "oklch(52% 0.12 145)" },
];
const links = [
  { title: "Book a pottery class", text: "Four places left in January", href: "#classes", big: true },
  { title: "The winter kiln", text: "New mugs and bowls", href: "#shop" },
  { title: "How I mix a glaze", text: "A 12 minute film", href: "#film" },
  { title: "Where to find me", text: "Studio in Porto, open on Saturdays", href: "#visit" },
];
const social = [["Instagram", InstagramIcon], ["YouTube", YoutubeIcon], ["Website", GlobeIcon], ["Email", MailIcon]] as const;

/** `hideNav` drops the share button when a host page already provides one. */
export default function LinkInBioTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [at, setAt] = React.useState(0);
  const [shared, setShared] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "wrong" | "done">("idle");
  const g = grounds[at];
  const share = async () => {
    const url = window.location.href;
    // The phone's own share sheet where there is one, otherwise the clipboard.
    try { if (navigator.share) await navigator.share({ title: "Nora Vance", url }); else { await navigator.clipboard.writeText(url); setShared(true); setTimeout(() => setShared(false), 2000); } } catch { /* they closed the sheet */ }
  };
  return (
    <div className="@container min-h-full transition-colors duration-[var(--dur-short)]" style={{ background: g.page, color: g.ink }}>
      <main className="mx-auto grid max-w-md gap-8 px-4 pb-16 pt-6">
        <div className="flex h-9 items-center justify-between">
          <div role="radiogroup" aria-label="Colours" className="flex gap-1">
            {grounds.map((x, i) => <label key={x.id} className="relative grid size-8 cursor-pointer place-items-center rounded-full has-checked:outline-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2" style={{ outlineColor: "currentColor" }}><input type="radio" name="ground" aria-label={x.name} checked={i === at} onChange={() => setAt(i)} className="absolute inset-0 cursor-pointer opacity-0" /><span className="size-6 rounded-full border border-current/20" style={{ background: x.mark }} /></label>)}
          </div>
          {!hideNav && <button type="button" onClick={share} className="flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current [&_svg]:size-4" style={{ background: g.card }}>{shared ? <CheckIcon aria-hidden /> : <LinkIcon aria-hidden />}<span aria-live="polite">{shared ? "Copied" : "Share"}</span></button>}
        </div>

        <header className="grid justify-items-center gap-4 text-center">
          <Avatar fallback="NV" className="size-24 text-2xl [&>*]:text-inherit" style={{ background: g.mark, color: at === 2 ? "white" : "oklch(25% 0.03 70)" }} />
          <div className="grid gap-2"><h1 className="font-display text-3xl font-semibold tracking-tight">Nora Vance</h1><p className="text-pretty">I make plates you want to eat from, and teach other people to do the same.</p></div>
          <ul className="flex gap-2">{social.map(([name, Icon]) => <li key={name}><a href={`#${name.toLowerCase()}`} aria-label={name} className="grid size-10 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current" style={{ background: g.card }}><Icon className="size-5" /></a></li>)}</ul>
        </header>

        <nav aria-label="Links">
          <ul className="grid gap-3">
            {links.map((l) => (
              <li key={l.title}>
                <a href={l.href} className={cn("group flex items-center gap-4 rounded-panel p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current", l.big && "p-6")} style={l.big ? { background: g.ink, color: g.page } : { background: g.card }}>
                  <span className="grid min-w-0 flex-1 gap-1"><span className={cn("font-semibold", l.big && "text-xl tracking-tight")}>{l.title}</span><span className="text-sm opacity-80">{l.text}</span></span>
                  <ArrowRightIcon aria-hidden className="size-5 transition-transform duration-[var(--dur-short)] group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="letters" className="grid gap-4 rounded-panel p-6" style={{ background: g.card }}>
          <div className="grid gap-1"><h2 id="letters" className="font-semibold">A letter when the kiln opens</h2><p className="text-sm opacity-80">About six a year. Leave whenever you like.</p></div>
          {state === "done" ? <p role="status" className="flex items-center gap-2 text-sm font-medium"><CheckIcon aria-hidden className="size-4" /> Check your email to say yes.</p> : (
            <form noValidate className="grid gap-2" onSubmit={(e) => { e.preventDefault(); /* Send the address to your newsletter tool here. */ setState(/^\S+@\S+\.\S+$/.test(email) ? "done" : "wrong"); }}>
              <div className="flex gap-2"><Input type="email" autoComplete="email" aria-label="Email" aria-invalid={state === "wrong" || undefined} aria-describedby={state === "wrong" ? "letters-wrong" : undefined} placeholder="you@mail.example" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} className="min-w-0 flex-1 placeholder:text-current placeholder:opacity-70" style={{ background: g.page, color: g.ink }} /><Button type="submit" style={{ background: g.ink, color: g.page }}>Join</Button></div>
              {state === "wrong" && <p id="letters-wrong" role="alert" className="text-sm font-medium">Enter an address with an @ in it.</p>}
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
