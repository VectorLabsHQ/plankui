"use client";

import * as React from "react";
import { ArrowRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Label } from "./label";
import { NativeSelect } from "./native-select";

export interface OpenRole {
  id: string;
  title: string;
  team: string;
  /** Such as "Lisbon" or "Remote in Europe". */
  place: string;
  /** Such as "Full time". */
  type?: string;
  /** Such as "€62,000 to €74,000". */
  pay?: string;
  href: string;
}

export interface CareersListProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  roles: OpenRole[];
  /** Shown when there is nothing open, such as an address to write to. */
  empty?: React.ReactNode;
  className?: string;
}

/** Open jobs by team, with a filter for team and place once the list is long enough to need one. */
export function CareersList({ title = "Open roles", description, roles, empty = "Nothing is open right now.", className }: CareersListProps) {
  const [team, setTeam] = React.useState("");
  const [place, setPlace] = React.useState("");
  const id = React.useId();
  const uniq = (k: "team" | "place") => [...new Set(roles.map((r) => r[k]))].sort((a, b) => a.localeCompare(b));
  const shown = roles.filter((r) => (!team || r.team === team) && (!place || r.place === place));
  const teams = uniq("team").filter((t) => shown.some((r) => r.team === t));
  const pick = (key: string, label: string, value: string, set: (v: string) => void, options: string[]) => (
    <div className="grid gap-2"><Label htmlFor={`${id}-${key}`}>{label}</Label><NativeSelect id={`${id}-${key}`} value={value} onChange={(e) => set(e.target.value)}><option value="">All</option>{options.map((o) => <option key={o}>{o}</option>)}</NativeSelect></div>
  );
  return (
    <section aria-labelledby={id} className={cn("@container grid w-full gap-8 text-ink", className)}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="grid max-w-xl gap-3">
          <h2 id={id} className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>
          {description && <p className="text-muted">{description}</p>}
        </div>
        {roles.length > 5 && <div className="grid w-full grid-cols-2 gap-3 @xl:w-80">{pick("t", "Team", team, setTeam, uniq("team"))}{pick("p", "Place", place, setPlace, uniq("place"))}</div>}
      </div>
      <p role="status" className="sr-only">{shown.length} {shown.length === 1 ? "role" : "roles"}</p>
      {teams.map((t) => (
        <div key={t} className="grid gap-x-8 gap-y-3 border-t border-rule pt-6 @2xl:grid-cols-[10rem_minmax(0,1fr)]">
          <h3 className="text-sm font-medium text-muted @2xl:pt-3">{t}</h3>
          <ul className="grid">
            {shown.filter((r) => r.team === t).map((r) => (
              <li key={r.id} className="-mx-3">
                <a href={r.href} className="flex items-center gap-4 rounded-input p-3 hover:bg-paper-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
                  <span className="grid min-w-0 flex-1 gap-1"><span className="font-medium">{r.title}</span><span className="text-sm text-muted">{[r.place, r.type, r.pay].filter(Boolean).join(", ")}</span></span>
                  <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-muted rtl:rotate-180" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!shown.length && <p className="border-t border-rule py-8 text-muted">{roles.length ? "No role fits both. Try all teams or all places." : empty}</p>}
    </section>
  );
}
