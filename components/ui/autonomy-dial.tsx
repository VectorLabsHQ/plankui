"use client";

import * as React from "react";
import { CheckIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Slider } from "./slider";

export interface AutonomyLevel {
  id: string;
  name: string;
  /** One sentence on what the agent does at this level. */
  description: string;
}

export interface AutonomyAction {
  label: string;
  /** The first level (counting from 0) at which the agent does this without asking. Leave out if it must always ask. */
  from?: number;
}

export interface AutonomyDialProps {
  levels?: AutonomyLevel[];
  actions: AutonomyAction[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (level: number) => void;
  title?: string;
  className?: string;
}

const LEVELS: AutonomyLevel[] = [
  { id: "watch", name: "Suggest", description: "The agent proposes each step and waits for you." },
  { id: "assist", name: "Assist", description: "It does safe steps itself and asks before the rest." },
  { id: "act", name: "Act", description: "It works alone and asks only before steps that are hard to undo." },
];

/** How much an agent may do alone, with the list of what that means changing as the handle moves. */
export function AutonomyDial({ levels = LEVELS, actions, value, defaultValue = 1, onValueChange, title = "How much can the agent do alone?", className }: AutonomyDialProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const at = value ?? inner;
  const id = React.useId();
  const set = (n: number) => { setInner(n); onValueChange?.(n); };
  return (
    <section aria-labelledby={id} className={cn("vx-glass grid w-full max-w-md gap-4 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="grid gap-1">
        <h3 id={id} className="font-semibold">{title}</h3>
        <p className="min-h-10 text-sm text-muted">{levels[at].description}</p>
      </div>
      <div className="grid gap-1">
        <Slider aria-label={title} min={0} max={levels.length - 1} step={1} value={[at]} onValueChange={([n]) => set(n)} />
        <div className="flex justify-between text-sm">
          {levels.map((l, i) => (
            <button key={l.id} type="button" tabIndex={-1} onClick={() => set(i)} className={cn("min-h-8 rounded-sm", at === i ? "font-semibold text-ink" : "text-muted hover:text-ink")}>{l.name}</button>
          ))}
        </div>
      </div>
      <ul className="grid divide-y divide-rule border-t border-rule text-sm">
        {actions.map((a) => {
          const alone = a.from !== undefined && at >= a.from;
          return (
            <li key={a.label} className="flex min-h-11 items-center justify-between gap-3 last:-mb-2">
              <span className="min-w-0">{a.label}</span>
              <span key={String(alone)} className={cn("vx-fade-up flex shrink-0 items-center gap-1 text-xs font-medium", alone ? "text-success-wash-ink" : "text-muted")}>
                {alone && <CheckIcon aria-hidden className="size-3" />}{alone ? "Does it" : "Asks you"}
              </span>
            </li>
          );
        })}
      </ul>
      <p role="status" className="sr-only">{levels[at].name}: {levels[at].description}</p>
    </section>
  );
}
