"use client";

import * as React from "react";
import { CheckIcon, PlugIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { SearchField } from "./search-field";
import { Segmented } from "./segmented";

export interface Integration {
  id: string;
  name: string;
  /** One line on what it does. */
  description: string;
  /** Used by the category filter. */
  category: string;
  /** A logo. Leave it out to show the first letter on a tile. */
  icon?: React.ReactNode;
  connected?: boolean;
}

export interface IntegrationsGridProps {
  integrations: Integration[];
  /** Category names for the filter, without "All", which is added first. */
  categories?: string[];
  /** Called with the integration's id and its new state. */
  onToggle?: (id: string, connected: boolean) => void;
  title?: React.ReactNode;
  className?: string;
}

/** A searchable grid of apps to connect, filtered by category, each with a Connect or Connected button. */
export function IntegrationsGrid({ integrations, categories = [], onToggle, title = "Integrations", className }: IntegrationsGridProps) {
  const [query, setQuery] = React.useState("");
  const [cat, setCat] = React.useState("all");
  const q = query.trim().toLowerCase();
  const shown = integrations.filter((i) => (cat === "all" || i.category === cat) && (!q || `${i.name} ${i.description}`.toLowerCase().includes(q)));
  return (
    <section className={cn("@container grid gap-4 text-ink", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <SearchField className="w-full @xl:w-64" size="sm" value={query} onValueChange={setQuery} placeholder="Search apps" aria-label="Search apps" />
      </div>
      {categories.length > 0 && (
        <div className="overflow-x-auto">
          <Segmented size="sm" aria-label="Category" value={cat} onValueChange={setCat} options={[{ value: "all", label: "All" }, ...categories.map((c) => ({ value: c, label: c }))]} />
        </div>
      )}
      <p className="sr-only" aria-live="polite">{shown.length} {shown.length === 1 ? "app" : "apps"} shown</p>
      {shown.length === 0 ? (
        <EmptyState
          icon={<PlugIcon />}
          title="No apps match"
          description="Try another word or category."
          action={<Button variant="secondary" onClick={() => { setQuery(""); setCat("all"); }}>Show all apps</Button>}
        />
      ) : (
        <ul className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
          {shown.map((i) => (
            <li key={i.id} className="vx-glass grid content-start gap-3 rounded-panel border border-card-border bg-card p-4 shadow-card">
              <div className="flex items-start gap-3">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-input bg-paper-3 font-semibold text-ink-2 [&_svg]:size-5">
                  {i.icon ?? i.name.charAt(0)}
                </span>
                <div className="grid min-w-0 gap-0.5">
                  <h3 className="font-semibold">{i.name}</h3>
                  <p className="text-sm text-muted">{i.description}</p>
                </div>
              </div>
              {onToggle && (
                <Button
                  size="sm"
                  variant={i.connected ? "secondary" : "outline"}
                  className="justify-self-start"
                  onClick={() => onToggle(i.id, !i.connected)}
                >
                  {i.connected ? <><CheckIcon /> Connected</> : "Connect"}<span className="sr-only"> {i.name}</span>
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
