"use client";

import * as React from "react";
import { ArrowLeftIcon, BriefcaseIcon, CheckIcon, ClockIcon, MapPinIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileUpload, type UploadItem } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { PhoneField } from "@/components/ui/phone-field";
import { SearchField } from "@/components/ui/search-field";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

// Sample jobs at a made-up company. Load your own from your hiring tool.
const jobs = [
  { id: "design", title: "Product designer", team: "Design", place: "Lisbon", remote: true, type: "Full time", pay: "€52,000 to €64,000", about: "You turn a rough problem into screens people understand, and stay with them until they ship.", does: ["Design flows for shop owners and their staff", "Test ideas with five customers a month", "Keep our components in good order"], needs: ["Work you can show and explain", "Ease with forms, tables and other plain things", "Clear written English"] },
  { id: "mobile", title: "Mobile engineer", team: "Engineering", place: "Berlin", remote: true, type: "Full time", pay: "€68,000 to €82,000", about: "You own the app that shop staff open first thing in the morning.", does: ["Build features in React Native", "Keep start-up under two seconds on older phones", "Answer for the app once a month, on rota"], needs: ["Apps of yours in a store", "Care for people using a screen reader", "Some native code, on either side"] },
  { id: "support", title: "Customer support lead", team: "Support", place: "Porto", remote: false, type: "Full time", pay: "€36,000 to €42,000", about: "You lead four people who answer our customers, and you answer some yourself.", does: ["Plan the week and look after the team", "Write help articles from what people ask", "Bring what you hear to the product team"], needs: ["A year or more leading a small team", "Portuguese and English", "Patience, and a sense of humour"] },
  { id: "data", title: "Data analyst", team: "Operations", place: "Lisbon", remote: true, type: "Part time", pay: "€30,000 for 24 hours", about: "You help us see which carriers keep their word.", does: ["Look after our delivery reports", "Answer questions with a chart and two sentences", "Find the numbers that do not add up"], needs: ["SQL you write without looking it up", "A habit of asking why a number moved"] },
  { id: "warehouse", title: "Warehouse planner", team: "Operations", place: "Porto", remote: false, type: "Full time", pay: "€28,000 to €33,000", about: "You make sure the right parcels leave on the right van.", does: ["Plan each day’s routes", "Order packing material", "Walk the floor twice a day"], needs: ["Experience in a warehouse or with deliveries", "A forklift licence, or the wish to get one"] },
];
type Job = (typeof jobs)[number];
const uniq = (k: "team" | "place") => [...new Set(jobs.map((j) => j[k]))].sort();

function Facts({ job }: { job: Job }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted [&_svg]:size-4 [&>span]:flex [&>span]:items-center [&>span]:gap-2">
      <span><BriefcaseIcon /> {job.team}</span><span><MapPinIcon /> {job.place}{job.remote ? ", or remote" : ""}</span><span><ClockIcon /> {job.type}</span>
    </p>
  );
}

function Apply({ job, onSent }: { job: Job; onSent: () => void }) {
  const [files, setFiles] = React.useState<UploadItem[]>([]);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const errors = {
    name: name.trim() ? undefined : "Enter your name.",
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email address like name@halyard.example.",
    cv: files.length ? undefined : "Add your CV.",
  };
  return (
    <form
      noValidate
      className="grid gap-6 rounded-panel border border-card-border bg-card p-6 shadow-card"
      onSubmit={(e) => {
        e.preventDefault();
        // Send the form to your server here.
        if (!Object.values(errors).some(Boolean)) return onSent();
        setTried(true);
        e.currentTarget.querySelector<HTMLInputElement>(errors.name ? "[autocomplete=name]" : errors.email ? "[type=email]" : "[type=file]")?.focus();
      }}
    >
      <h2 className="text-lg font-semibold">Apply for {job.title}</h2>
      <Field label="Full name" error={tried ? errors.name : undefined}><Input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Email" error={tried ? errors.email : undefined}><Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label="Phone (optional)"><PhoneField name="phone" defaultCountry="PT" /></Field>
      <div className="grid gap-2">
        <p className="text-sm font-medium">CV</p>
        <FileUpload items={files} multiple={false} accept=".pdf,.doc,.docx" hint="PDF or Word, up to 10 MB" onFiles={(f) => setFiles(f.slice(0, 1).map((x) => ({ id: x.name, name: x.name, size: x.size })))} onRemove={() => setFiles([])} />
        {tried && errors.cv && <p className="text-xs text-danger-wash-ink">{errors.cv}</p>}
      </div>
      <Field label="Why this job? (optional)" hint="A few lines are enough."><Textarea rows={4} /></Field>
      <Button type="submit">Send application</Button>
      <p className="text-xs text-muted">We keep your details for six months, then delete them.</p>
    </form>
  );
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function JobBoardTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [q, setQ] = React.useState("");
  const [team, setTeam] = React.useState("");
  const [place, setPlace] = React.useState("");
  const [remote, setRemote] = React.useState(false);
  const [open, setOpen] = React.useState<Job | null>(null);
  const [sent, setSent] = React.useState<string[]>([]);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const go = (j: Job | null) => { moved.current = true; setOpen(j); };
  React.useEffect(() => { if (moved.current) heading.current?.focus(); moved.current = false; }, [open]);
  const shown = jobs.filter((j) => `${j.title} ${j.team} ${j.place}`.toLowerCase().includes(q.trim().toLowerCase()) && (!team || j.team === team) && (!place || j.place === place) && (!remote || j.remote));

  return (
    <div className="@container min-h-full bg-paper text-ink">
      {!hideNav && <header className="mx-auto flex max-w-5xl items-center px-4 py-4 font-semibold @3xl:px-8">Halyard</header>}
      <main className="mx-auto grid max-w-5xl gap-8 px-4 pb-24 pt-8 @3xl:px-8">
        {open ? (
          <>
            <Button variant="ghost" size="sm" className="-ms-3 justify-self-start" onClick={() => go(null)}><ArrowLeftIcon className="rtl:rotate-180" /> All jobs</Button>
            <div className="grid gap-12 @4xl:grid-cols-[minmax(0,1fr)_24rem]">
              <article className="grid content-start gap-8">
                <div className="grid gap-4"><h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none">{open.title}</h1><Facts job={open} /><p className="font-medium tabular-nums">{open.pay} a year</p></div>
                <p className="max-w-prose text-lg leading-relaxed text-ink-2">{open.about}</p>
                {([["What you do", open.does], ["What you bring", open.needs]] as const).map(([title, items]) => (
                  <section key={title} className="grid gap-3"><h2 className="text-lg font-semibold">{title}</h2><ul className="grid list-disc gap-2 ps-6 text-ink-2 marker:text-muted">{items.map((x) => <li key={x}>{x}</li>)}</ul></section>
                ))}
              </article>
              {sent.includes(open.id) ? (
                <div role="status" className="grid content-start justify-items-start gap-3 self-start rounded-panel border border-card-border bg-card p-6 shadow-card"><span className="grid size-10 place-items-center rounded-full bg-success-wash text-success-wash-ink"><CheckIcon className="size-4" /></span><h2 className="text-lg font-semibold">Application sent</h2><p className="text-sm text-muted">We read every one and answer within ten working days.</p></div>
              ) : <Apply key={open.id} job={open} onSent={() => setSent((s) => [...s, open.id])} />}
            </div>
          </>
        ) : (
          <>
            <div className="grid gap-3"><h1 ref={heading} tabIndex={-1} className="text-balance text-3xl font-semibold tracking-tight outline-none @3xl:text-4xl">Work with us</h1><p className="max-w-prose text-ink-2">We make shipping simple for small shops, from Lisbon, Porto and Berlin.</p></div>
            <div role="search" className="grid gap-3 @2xl:grid-cols-[minmax(0,1fr)_auto_auto_auto] @2xl:items-center">
              <SearchField aria-label="Search jobs" placeholder="Search jobs" value={q} onValueChange={setQ} />
              <NativeSelect aria-label="Team" value={team} onChange={(e) => setTeam(e.target.value)}><option value="">Every team</option>{uniq("team").map((x) => <option key={x}>{x}</option>)}</NativeSelect>
              <NativeSelect aria-label="Place" value={place} onChange={(e) => setPlace(e.target.value)}><option value="">Every place</option>{uniq("place").map((x) => <option key={x}>{x}</option>)}</NativeSelect>
              <label className="flex h-9 items-center gap-3 text-sm font-medium"><Switch checked={remote} onCheckedChange={setRemote} /> Remote</label>
            </div>
            <section aria-label="Jobs" className="grid gap-4">
              <p role="status" className="text-sm text-muted">{shown.length === 1 ? "1 job" : `${shown.length} jobs`}</p>
              {shown.length === 0 && <div className="grid justify-items-center gap-4 rounded-card border border-card-border bg-card p-8 text-center shadow-card"><p className="text-ink-2">No open job fits these filters.</p><Button variant="secondary" onClick={() => { setQ(""); setTeam(""); setPlace(""); setRemote(false); }}>Clear filters</Button></div>}
              <ul className="grid gap-3">
                {shown.map((j) => (
                  <li key={j.id}>
                    <button type="button" onClick={() => go(j)} className="grid w-full gap-3 rounded-card border border-card-border bg-card p-6 text-start shadow-card hover:border-rule-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-center">
                      <span className="grid gap-2"><span className="flex flex-wrap items-center gap-3 text-lg font-semibold">{j.title}{sent.includes(j.id) && <Badge variant="success">Applied</Badge>}</span><Facts job={j} /></span>
                      <span className="text-sm font-medium tabular-nums">{j.pay}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
