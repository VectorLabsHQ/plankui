"use client";

import * as React from "react";
import { CheckIcon, HeartIcon, ShoppingBagIcon } from "@plankui/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { DescriptionList } from "@/components/ui/description-list";
import { NumberInput } from "@/components/ui/number-input";
import { cn } from "@/lib/cn";

const colours = [
  { id: "moss", name: "Moss", hex: "#5b7553", stock: 14 },
  { id: "clay", name: "Clay", hex: "#c0603f", stock: 3 },
  { id: "ink", name: "Ink", hex: "#2f3640", stock: 0 },
];
// The lamp is drawn in code so the template works offline. Swap each view for a photo of your product.
const views = [
  { name: "Whole lamp", box: "0 0 200 200" },
  { name: "Shade", box: "72 18 110 110" },
  { name: "Joint", box: "28 72 72 72" },
  { name: "Base", box: "20 120 80 80" },
];
const PRICE = 148;

function Lamp({ box, colour, className }: { box: string; colour: string; className?: string }) {
  return (
    <svg viewBox={box} aria-hidden className={className} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="66" cy="180" rx="44" ry="5" fill="var(--ink)" opacity=".12" />
      <path d="M118 92 74 178h112l-28-74Z" fill="#ffd977" opacity=".28" />
      <path d="M62 172V112L56 100l58-46" fill="none" stroke={colour} strokeWidth="7" />
      <circle cx="58" cy="104" r="9" fill={colour} stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <path d="M32 172c0-8 14-12 30-12s30 4 30 12v5H32Z" fill={colour} />
      <path d="m106 46 26-14 34 66-52 0Z" fill={colour} />
      <path d="m106 46 12-6 10 58h-14Z" fill="#fff" opacity=".16" />
      <ellipse cx="140" cy="98" rx="26" ry="5" fill="#ffe7a8" />
    </svg>
  );
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function ProductDetailTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [colour, setColour] = React.useState(colours[0]);
  const [view, setView] = React.useState(0);
  const [count, setCount] = React.useState(1);
  const [saved, setSaved] = React.useState(false);
  const [basket, setBasket] = React.useState(0);
  const [added, setAdded] = React.useState("");
  const id = React.useId();
  const add = () => {
    // Send { colour: colour.id, count } to your basket here.
    setBasket((n) => n + count);
    setAdded(`${count} ${colour.name} ${count === 1 ? "lamp" : "lamps"} added to your basket`);
  };
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 @3xl:px-8">
        {!hideNav && (
          <header className="flex items-center justify-between gap-4">
            <span className="font-display text-lg font-semibold">Halyard Home</span>
            <Button variant="ghost" size="sm"><ShoppingBagIcon /> Basket <span className="tabular-nums">{basket}</span></Button>
          </header>
        )}
        <Breadcrumb aria-label="Breadcrumb">
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="#lighting">Lighting</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="#desk">Desk lamps</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Tern</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <main className="grid gap-8 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @3xl:gap-12">
          <section aria-label="Pictures" className="grid content-start gap-3">
            <div role="img" aria-label={`Tern desk lamp in ${colour.name.toLowerCase()}, ${views[view].name.toLowerCase()}`} className="grid aspect-square place-items-center overflow-hidden rounded-panel bg-paper-3">
              <Lamp key={view} box={views[view].box} colour={colour.hex} className="vx-fade-up size-full" />
            </div>
            <ul className="grid grid-cols-4 gap-3">
              {views.map((v, i) => (
                <li key={v.name}>
                  <button type="button" aria-label={v.name} aria-pressed={i === view} onClick={() => setView(i)} className={cn("block aspect-square w-full overflow-hidden rounded-card bg-paper-3 outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus", i === view && "ring-2 ring-ink")}>
                    <Lamp box={v.box} colour={colour.hex} className="size-full" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={`${id}-name`} className="grid content-start gap-6">
            <div className="grid gap-3">
              <h1 id={`${id}-name`} className="font-display text-4xl font-semibold tracking-tight">Tern desk lamp</h1>
              <p className="text-2xl tabular-nums">€{PRICE}</p>
              <p className="text-ink-2">A steel lamp with one joint. Push the arm and it stays where you leave it, without springs or knobs.</p>
            </div>
            <fieldset className="grid gap-3">
              <legend className="mb-3 text-sm font-medium">Colour: <span className="text-muted">{colour.name}</span></legend>
              <div className="flex gap-3">
                {colours.map((c) => (
                  <label key={c.id} title={c.name} className={cn("grid size-10 cursor-pointer place-items-center rounded-full text-white outline-offset-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus", c.id === colour.id && "ring-2 ring-ink ring-offset-2 ring-offset-paper")} style={{ background: c.hex }}>
                    <input type="radio" name={`${id}-colour`} className="sr-only" checked={c.id === colour.id} onChange={() => { setColour(c); setCount(1); setAdded(""); }} />
                    <span className="sr-only">{c.name}{c.stock ? "" : ", sold out"}</span>
                    {c.id === colour.id && <CheckIcon aria-hidden className="size-4" />}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3">
              <p>{colour.stock === 0 ? <Badge>Sold out</Badge> : colour.stock < 5 ? <Badge variant="warning">{colour.stock} left</Badge> : <Badge variant="success">In stock</Badge>}</p>
              <div className="flex flex-wrap gap-3">
                <NumberInput aria-label="Quantity" value={count} onValueChange={setCount} min={1} max={Math.max(1, colour.stock)} disabled={!colour.stock} className="w-32" />
                <Button className="min-w-40 flex-1" disabled={!colour.stock} onClick={add}>{colour.stock ? "Add to basket" : "Sold out"}</Button>
                <Button variant="outline" size="icon" aria-label="Save for later" aria-pressed={saved} onClick={() => setSaved((s) => !s)}><HeartIcon className={cn(saved && "fill-current text-danger")} /></Button>
              </div>
              <p role="status" className="min-h-5 text-sm text-muted">{added}</p>
            </div>
            <Accordion type="multiple" defaultValue={["size"]}>
              <AccordionItem value="size">
                <AccordionTrigger>Size and material</AccordionTrigger>
                <AccordionContent className="pe-0">
                  <DescriptionList items={[
                    { id: "h", term: "Height", description: "46 cm" },
                    { id: "r", term: "Reach", description: "38 cm" },
                    { id: "m", term: "Material", description: "Powder-coated steel" },
                    { id: "b", term: "Bulb", description: "E14, up to 8 W, not included" },
                  ]} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery">
                <AccordionTrigger>Delivery and returns</AccordionTrigger>
                <AccordionContent>Sent within two working days. Send it back within 30 days if it does not suit your desk.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger>Care</AccordionTrigger>
                <AccordionContent>Wipe with a dry cloth. Let the shade cool first.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        </main>
      </div>
    </div>
  );
}
