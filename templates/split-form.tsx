"use client";

import { useState } from "react";
import { CheckIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupText } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { ListInput } from "@/components/ui/list-input";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const start = { name: "Corner Bakery", site: "corner-bakery", about: "Bread, buns and one very good cake.", mail: "hello@corner.example", zone: "Europe/Lisbon", links: [{ name: "Menu", url: "https://corner.example/menu" }], orders: true, weekly: false };

/** What is wrong with the form, by field. */
function check(v: typeof start) {
  const wrong: Partial<Record<"name" | "site" | "mail", string>> = {};
  if (!v.name.trim()) wrong.name = "Give your shop a name.";
  if (!/^[a-z0-9-]{3,}$/.test(v.site)) wrong.site = "Use three or more small letters, numbers or dashes.";
  if (!/^\S+@\S+\.\S+$/.test(v.mail)) wrong.mail = "This is not a full email address.";
  return wrong;
}

function Part({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 py-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @3xl:gap-12">
      <div className="grid content-start gap-1"><h2 className="font-semibold">{title}</h2><p className="max-w-xs text-sm text-muted">{text}</p></div>
      <div className="grid min-w-0 content-start gap-6">{children}</div>
    </section>
  );
}

function Row({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label>{children}{(error || hint) && <p id={`${id}-note`} role={error ? "alert" : undefined} className={error ? "text-sm text-danger" : "text-sm text-muted"}>{error ?? hint}</p>}</div>;
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function SplitFormTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [saved, setSaved] = useState(start);
  const [form, setForm] = useState(start);
  const [tried, setTried] = useState(false);
  const [note, setNote] = useState("");
  const set = (change: Partial<typeof start>) => { setForm((f) => ({ ...f, ...change })); setNote(""); };
  const wrong = tried ? check(form) : {};
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const first = Object.keys(check(form))[0];
    if (first) { document.getElementById(`shop-${first}`)?.focus(); return; }
    setSaved(form); setTried(false); setNote("Saved.");
  };
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <form noValidate onSubmit={save} className="mx-auto max-w-5xl px-4 pb-4 @3xl:px-8">
        {!hideNav && <header className="grid gap-1 pt-8"><h1 className="text-2xl font-semibold tracking-tight">Shop details</h1><p className="text-sm text-muted">Shown on your page, your receipts and your labels.</p></header>}
        <div className="divide-y divide-rule">
          <Part title="Your shop" text="The name and the address people type.">
            <Row id="shop-name" label="Name" error={wrong.name}><Input id="shop-name" aria-invalid={!!wrong.name || undefined} aria-describedby={wrong.name ? "shop-name-note" : undefined} value={form.name} onChange={(e) => set({ name: e.target.value })} /></Row>
            <Row id="shop-site" label="Page address" error={wrong.site} hint="Old links stop working when you change this.">
              <InputGroup invalid={!!wrong.site}><InputGroupText>halyard.example/</InputGroupText><Input id="shop-site" aria-invalid={!!wrong.site || undefined} aria-describedby="shop-site-note" value={form.site} onChange={(e) => set({ site: e.target.value })} /></InputGroup>
            </Row>
            <Row id="shop-about" label="About" hint={`${160 - form.about.length} characters left`}><Textarea id="shop-about" rows={3} maxLength={160} aria-describedby="shop-about-note" value={form.about} onChange={(e) => set({ about: e.target.value })} /></Row>
          </Part>
          <Part title="How to reach you" text="We send order questions here. Shoppers never see it.">
            <div className="grid gap-6 @xl:grid-cols-2">
              <Row id="shop-mail" label="Email" error={wrong.mail}><Input id="shop-mail" type="email" autoComplete="email" aria-invalid={!!wrong.mail || undefined} aria-describedby={wrong.mail ? "shop-mail-note" : undefined} value={form.mail} onChange={(e) => set({ mail: e.target.value })} /></Row>
              <Row id="shop-zone" label="Time zone"><NativeSelect id="shop-zone" value={form.zone} onChange={(e) => set({ zone: e.target.value })}>{["Europe/Lisbon", "Europe/Berlin", "Africa/Lagos", "Asia/Kolkata", "America/New_York"].map((z) => <option key={z} value={z}>{z.split("/")[1].replace("_", " ")}</option>)}</NativeSelect></Row>
            </div>
          </Part>
          <Part title="Links" text="Up to four, shown under the text about your shop.">
            <ListInput label="Links on your page" noun="link" max={4} sortable value={form.links} onValueChange={(links) => set({ links })} newRow={() => ({ name: "", url: "" })}>
              {(l, change, i) => <><Input aria-label={`Name of link ${i + 1}`} placeholder="Name" value={l.name} onChange={(e) => change({ name: e.target.value })} /><Input aria-label={`Address of link ${i + 1}`} type="url" placeholder="https://" value={l.url} onChange={(e) => change({ url: e.target.value })} /></>}
            </ListInput>
          </Part>
          <Part title="Email from us" text="Receipts always arrive, whatever you choose here.">
            <ul className="grid gap-4">
              {([["orders", "New orders", "One email for each order."], ["weekly", "Weekly summary", "Orders and best sellers, every Monday."]] as const).map(([k, name, text]) => (
                <li key={k} className="flex items-start justify-between gap-4"><Label htmlFor={`shop-${k}`} className="grid gap-1"><span>{name}</span><span className="font-normal text-muted">{text}</span></Label><Switch id={`shop-${k}`} checked={form[k]} onCheckedChange={(on) => set({ [k]: on })} /></li>
              ))}
            </ul>
          </Part>
        </div>
        <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-pop-border bg-pop p-3 shadow-pop">
          <p role="status" className="flex items-center gap-2 px-1 text-sm text-muted">{note ? <><CheckIcon aria-hidden className="size-4 text-success" />{note}</> : dirty ? "You have changes that are not saved." : "Everything is saved."}</p>
          <div className="flex gap-2"><Button type="button" variant="ghost" disabled={!dirty} onClick={() => { setForm(saved); setTried(false); }}>Discard</Button><Button type="submit" disabled={!dirty}>Save changes</Button></div>
        </div>
      </form>
    </div>
  );
}
