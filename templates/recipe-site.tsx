"use client";

import * as React from "react";
import { ArrowLeftIcon, BookmarkIcon, ClockIcon, PrinterIcon, UsersIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { NumberInput } from "@/components/ui/number-input";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";

type Part = [amount: number | null, unit: string, name: string];
interface Recipe { id: string; name: string; kind: string; minutes: number; serves: number; text: string; plate: [string, string, string]; parts: Part[]; steps: { text: string; minutes?: number }[] }

// Sample recipes. Load your own from your CMS.
const recipes: Recipe[] = [
  { id: "beans", name: "Butter beans with lemon and dill", kind: "Dinner", minutes: 25, serves: 2, text: "One pan, a tin of beans and whatever herbs are left.", plate: ["oklch(88% 0.06 95)", "oklch(94% 0.04 95)", "oklch(58% 0.12 140)"], parts: [[2, "tbsp", "olive oil"], [1, "", "leek, sliced"], [400, "g", "cooked butter beans"], [150, "ml", "vegetable stock"], [0.5, "", "lemon, juice and peel"], [1, "handful", "dill"], [null, "", "salt and pepper"]], steps: [{ text: "Warm the oil in a wide pan. Cook the leek with a pinch of salt until it is soft.", minutes: 8 }, { text: "Add the beans and the stock. Let it bubble until the liquid is thick enough to coat a spoon.", minutes: 10 }, { text: "Take it off the heat. Stir in the lemon and most of the dill." }, { text: "Taste it, add salt and pepper, and put the rest of the dill on top." }] },
  { id: "granola", name: "Slow oven granola", kind: "Breakfast", minutes: 50, serves: 8, text: "Low heat and no stirring gives you proper lumps.", plate: ["oklch(72% 0.09 65)", "oklch(82% 0.09 75)", "oklch(48% 0.1 30)"], parts: [[300, "g", "rolled oats"], [100, "g", "almonds, chopped"], [80, "ml", "maple syrup"], [60, "ml", "olive oil"], [0.5, "tsp", "salt"], [100, "g", "dried cherries"]], steps: [{ text: "Heat the oven to 150 °C and line a tray with paper." }, { text: "Mix everything but the cherries. Press it flat on the tray." }, { text: "Bake until it is golden at the edges. Do not stir it.", minutes: 40 }, { text: "Let it cool on the tray, then break it up and add the cherries." }] },
  { id: "soup", name: "Roast carrot soup", kind: "Lunch", minutes: 45, serves: 4, text: "The oven does the work while you do something else.", plate: ["oklch(70% 0.16 50)", "oklch(78% 0.14 60)", "oklch(93% 0.03 90)"], parts: [[800, "g", "carrots"], [1, "", "onion, in wedges"], [2, "tbsp", "olive oil"], [1, "tsp", "cumin seeds"], [900, "ml", "vegetable stock"], [4, "tbsp", "thick yoghurt"]], steps: [{ text: "Heat the oven to 220 °C. Toss the carrots and onion with the oil and cumin." }, { text: "Roast until the edges go dark.", minutes: 30 }, { text: "Blend with the hot stock until it is smooth." }, { text: "Serve with a spoon of yoghurt." }] },
  { id: "flatbread", name: "Yoghurt flatbreads", kind: "Lunch", minutes: 30, serves: 4, text: "No yeast, and no waiting for anything to rise.", plate: ["oklch(86% 0.05 80)", "oklch(92% 0.035 85)", "oklch(55% 0.09 60)"], parts: [[250, "g", "plain flour"], [250, "g", "thick yoghurt"], [2, "tsp", "baking powder"], [0.5, "tsp", "salt"]], steps: [{ text: "Mix everything into a soft dough and knead it for a minute." }, { text: "Cut it into eight and roll each one thin." }, { text: "Cook in a dry, very hot pan, a minute on each side.", minutes: 16 }] },
  { id: "plums", name: "Baked plums with bay", kind: "Sweet", minutes: 35, serves: 4, text: "Good hot with cream, better cold the next morning.", plate: ["oklch(45% 0.13 15)", "oklch(56% 0.15 20)", "oklch(90% 0.05 60)"], parts: [[8, "", "plums, halved"], [3, "tbsp", "brown sugar"], [2, "", "bay leaves"], [75, "ml", "water"]], steps: [{ text: "Heat the oven to 180 °C. Lay the plums in a dish, cut side up." }, { text: "Add the sugar, bay and water." }, { text: "Bake until they are soft and the juice is thick.", minutes: 30 }] },
  { id: "eggs", name: "Soft eggs with greens", kind: "Breakfast", minutes: 12, serves: 1, text: "For the morning after a late night.", plate: ["oklch(60% 0.11 145)", "oklch(96% 0.02 95)", "oklch(80% 0.16 80)"], parts: [[2, "", "eggs"], [100, "g", "spinach"], [1, "tsp", "butter"], [1, "slice", "sourdough"], [null, "", "chilli flakes"]], steps: [{ text: "Boil the eggs, then cool them under the tap.", minutes: 7 }, { text: "Melt the butter and turn the spinach in it until it just gives in." }, { text: "Put it all on toast, with chilli." }] },
];
const kinds = ["All", "Breakfast", "Lunch", "Dinner", "Sweet"];

/** An amount for another number of people: 0.75 becomes ¾, and grams go to the nearest 5. */
function amount(n: number | null, unit: string, by: number) {
  if (n === null) return "";
  const x = n * by;
  if (unit === "g" || unit === "ml") return String(Math.max(5, Math.round(x / 5) * 5));
  const quarters = Math.max(1, Math.round(x * 4));
  const whole = Math.floor(quarters / 4);
  return `${whole || ""}${["", "¼", "½", "¾"][quarters % 4]}`;
}

/** A plate seen from above, in the recipe's own colours. Use photographs on your site. */
function Plate({ colours: [ground, food, top], className }: { colours: Recipe["plate"]; className?: string }) {
  return (
    <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <rect width="320" height="240" fill={ground} opacity=".45" /><circle cx="164" cy="126" r="92" fill="black" opacity=".08" /><circle cx="160" cy="120" r="92" fill="white" /><circle cx="160" cy="120" r="70" fill={food} />
      {[[128, 96, 15], [170, 86, 11], [196, 116, 16], [180, 152, 12], [136, 148, 17], [152, 118, 10]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? ground : top} />)}
    </svg>
  );
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function RecipeSiteTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [q, setQ] = React.useState("");
  const [kind, setKind] = React.useState("All");
  const [saved, setSaved] = React.useState<string[]>(["soup"]);
  const [onlySaved, setOnlySaved] = React.useState(false);
  const [open, setOpen] = React.useState<Recipe | null>(null);
  const [people, setPeople] = React.useState(2);
  const [have, setHave] = React.useState<string[]>([]);
  const [step, setStep] = React.useState(0);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const go = (r: Recipe | null) => { moved.current = true; setOpen(r); setHave([]); setStep(0); if (r) setPeople(r.serves); };
  React.useEffect(() => { if (moved.current) heading.current?.focus(); moved.current = false; }, [open]);
  const t = q.trim().toLowerCase();
  const shown = recipes.filter((r) => (kind === "All" || r.kind === kind) && (!onlySaved || saved.includes(r.id)) && (!t || `${r.name} ${r.parts.map((p) => p[2]).join(" ")}`.toLowerCase().includes(t)));
  const save = (r: Recipe) => { const on = saved.includes(r.id); return <IconButton label={on ? `Take ${r.name} out of saved` : `Save ${r.name}`} aria-pressed={on} variant="secondary" icon={<BookmarkIcon className={cn(on && "fill-current text-accent")} />} onClick={() => setSaved(on ? saved.filter((x) => x !== r.id) : [...saved, r.id])} />; };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      {!hideNav && <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 @3xl:px-8"><button type="button" onClick={() => go(null)} className="rounded-sm font-display text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">Small Kitchen</button><p className="hidden text-sm text-muted @md:block">Six things to cook this week</p></header>}
      <main className="mx-auto grid max-w-5xl gap-8 px-4 pb-24 pt-4 @3xl:px-8">
        {open ? (
          <article className="grid gap-8">
            <div className="flex items-center justify-between print:hidden"><Button variant="ghost" size="sm" onClick={() => go(null)}><ArrowLeftIcon className="rtl:rotate-180" /> All recipes</Button><div className="flex gap-2"><IconButton label="Print" icon={<PrinterIcon />} variant="secondary" onClick={() => window.print()} />{save(open)}</div></div>
            <header className="grid items-center gap-8 @3xl:grid-cols-2">
              <div className="grid gap-4"><h1 ref={heading} tabIndex={-1} className="text-balance font-display text-4xl font-semibold tracking-tight outline-none">{open.name}</h1><p className="text-lg text-ink-2">{open.text}</p><p className="flex items-center gap-2 text-sm text-muted"><ClockIcon aria-hidden className="size-4" /> {open.minutes} minutes</p></div>
              <Plate colours={open.plate} className="aspect-4/3 w-full rounded-panel print:hidden" />
            </header>
            <div className="grid gap-8 @3xl:grid-cols-[280px_minmax(0,1fr)]">
              <section aria-labelledby="parts" className="grid content-start gap-4">
                <h2 id="parts" className="text-xl font-semibold tracking-tight">You need</h2>
                <div className="flex items-center gap-3 text-sm"><UsersIcon aria-hidden className="size-4 text-muted" /> For <NumberInput aria-label="How many people" min={1} max={20} value={people} onValueChange={setPeople} className="w-28" /></div>
                <ul className="divide-y divide-rule border-y border-rule">
                  {open.parts.map(([n, unit, name]) => <li key={name}><label className="flex min-h-10 items-center gap-3 text-sm"><Checkbox checked={have.includes(name)} onCheckedChange={(on) => setHave(on === true ? [...have, name] : have.filter((x) => x !== name))} /><span className={cn(have.includes(name) && "text-muted line-through")}>{n !== null && <b className="font-semibold tabular-nums">{amount(n, unit, people / open.serves)}{unit === "g" || unit === "ml" ? ` ${unit} ` : unit ? ` ${unit}${/handful|slice/.test(unit) && (n * people) / open.serves > 1 ? "s" : ""} of ` : " "}</b>}{name}</span></label></li>)}
                </ul>
              </section>
              <section aria-labelledby="steps" className="grid content-start gap-4">
                <h2 id="steps" className="text-xl font-semibold tracking-tight">What to do</h2>
                <ol className="grid gap-2">
                  {open.steps.map((s, i) => (
                    <li key={i}>
                      <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)} className={cn("grid w-full grid-cols-[32px_minmax(0,1fr)] gap-4 rounded-panel p-4 text-start focus-visible:outline-2 focus-visible:outline-focus", i === step ? "bg-accent-wash" : i < step && "text-muted")}>
                        <span className={cn("grid size-8 place-items-center rounded-full text-sm font-semibold tabular-nums", i === step ? "bg-accent text-accent-ink" : "bg-paper-3 text-ink-2")}>{i + 1}</span>
                        <span className="grid gap-2 pt-1"><span className="text-pretty">{s.text}</span>{s.minutes && <span className="flex items-center gap-2 text-sm text-muted"><ClockIcon aria-hidden className="size-4" /> {s.minutes} minutes</span>}</span>
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="flex items-center justify-between print:hidden"><Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Step before</Button><p role="status" className="text-sm tabular-nums text-muted">{step + 1} of {open.steps.length}</p><Button disabled={step === open.steps.length - 1} onClick={() => setStep(step + 1)}>Next step</Button></div>
              </section>
            </div>
          </article>
        ) : (
          <>
            <h1 ref={heading} tabIndex={-1} className="max-w-xl text-balance font-display text-4xl font-semibold tracking-tight outline-none @3xl:text-5xl">What do you feel like eating?</h1>
            <div className="flex flex-wrap items-center gap-3"><SearchField value={q} onValueChange={setQ} aria-label="Search recipes" placeholder="A dish, or what you have" className="w-full max-w-64" /><div className="max-w-full overflow-x-auto"><Segmented size="sm" aria-label="Meal" value={kind} onValueChange={setKind} options={kinds.map((k) => ({ value: k, label: k }))} /></div><Button size="sm" variant={onlySaved ? "secondary" : "ghost"} aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}><BookmarkIcon /> Saved</Button></div>
            {shown.length ? (
              <ul className="grid gap-x-4 gap-y-8 @lg:grid-cols-2 @4xl:grid-cols-3">
                {shown.map((r) => (
                  <li key={r.id} className="relative grid content-start gap-3">
                    <Plate colours={r.plate} className="aspect-4/3 w-full rounded-panel" />
                    <div className="grid gap-1"><h2 className="font-semibold"><button type="button" onClick={() => go(r)} className="text-start outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-focus">{r.name}</button></h2><p className="text-sm text-muted">{r.minutes} minutes, for {r.serves}</p></div>
                    <div className="absolute end-3 top-3">{save(r)}</div>
                  </li>
                ))}
              </ul>
            ) : <EmptyState title="Nothing like that yet" description="Try one thing you have, such as eggs or carrots." action={<Button variant="secondary" onClick={() => { setQ(""); setKind("All"); setOnlySaved(false); }}>Show all recipes</Button>} />}
          </>
        )}
      </main>
    </div>
  );
}
