"use client";

import * as React from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Checkbox } from "./checkbox";
import { IconButton } from "./icon-button";
import { SearchField } from "./search-field";

export interface TransferItem {
  id: string;
  label: string;
  description?: string;
  /** Stays where it is. */
  disabled?: boolean;
}

export interface TransferListProps {
  items: TransferItem[];
  /** Ids in the right-hand list, in order. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Headings of the two lists. */
  titles?: [from: string, to: string];
  className?: string;
}

function Pane({ title, items, ticked, onTick, empty }: { title: string; items: TransferItem[]; ticked: Set<string>; onTick: (ids: string[], on: boolean) => void; empty: string }) {
  const [q, setQ] = React.useState("");
  const id = React.useId();
  const shown = items.filter((i) => `${i.label} ${i.description ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  const free = shown.filter((i) => !i.disabled);
  const on = free.filter((i) => ticked.has(i.id)).length;
  return (
    <section aria-labelledby={id} className="vx-glass flex min-w-0 flex-col rounded-card border border-card-border bg-card shadow-card">
      <div className="grid gap-3 border-b border-rule p-3">
        <div className="flex items-center gap-3 px-1">
          <Checkbox aria-label={`Select all in ${title}`} disabled={!free.length} checked={on > 0 && on === free.length ? true : on > 0 ? "indeterminate" : false} onCheckedChange={() => onTick(free.map((i) => i.id), on !== free.length)} />
          <h3 id={id} className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h3>
          <span className="text-sm tabular-nums text-muted">{on ? `${on} of ${items.length}` : items.length}</span>
        </div>
        <SearchField size="sm" value={q} onValueChange={setQ} aria-label={`Search ${title}`} />
      </div>
      <ul className="h-56 overflow-y-auto p-2">
        {shown.length === 0 && <li className="px-3 py-10 text-center text-sm text-muted">{items.length ? "Nothing found." : empty}</li>}
        {shown.map((i) => (
          <li key={i.id}>
            <label data-disabled={i.disabled || undefined} className={cn("flex min-h-9 cursor-pointer items-center gap-3 rounded-sm px-2 py-1 text-sm hover:bg-paper-3", i.disabled && "pointer-events-none opacity-50")}>
              <Checkbox disabled={i.disabled} checked={ticked.has(i.id)} onCheckedChange={(v) => onTick([i.id], v === true)} />
              <span className="grid min-w-0">
                <span className="truncate font-medium">{i.label}</span>
                {i.description && <span className="truncate text-xs text-muted">{i.description}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Two lists side by side. Tick items and move them across. */
export function TransferList({ items, value, defaultValue = [], onValueChange, titles = ["Available", "Chosen"], className }: TransferListProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const [ticked, setTicked] = React.useState<Set<string>>(new Set());
  const [said, setSaid] = React.useState("");
  const chosen = value ?? inner;
  const left = items.filter((i) => !chosen.includes(i.id));
  const right = chosen.map((id) => items.find((i) => i.id === id)).filter((i): i is TransferItem => !!i);

  const tick = (ids: string[], on: boolean) => setTicked((s) => { const n = new Set(s); for (const id of ids) if (on) n.add(id); else n.delete(id); return n; });
  const move = (from: TransferItem[], across: boolean) => {
    const ids = from.filter((i) => ticked.has(i.id)).map((i) => i.id);
    const next = across ? [...chosen, ...ids] : chosen.filter((id) => !ids.includes(id));
    setInner(next);
    onValueChange?.(next);
    tick(ids, false);
    setSaid(`${ids.length} moved to ${titles[across ? 1 : 0]}`);
  };
  const count = (list: TransferItem[]) => list.filter((i) => ticked.has(i.id)).length;

  return (
    <div className={cn("@container w-full", className)}>
      <div className="grid gap-3 @xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @xl:items-center">
        <Pane title={titles[0]} items={left} ticked={ticked} onTick={tick} empty="Everything is chosen." />
        <div className="flex justify-center gap-2 @xl:flex-col">
          <IconButton variant="secondary" label={`Move to ${titles[1]}`} disabled={!count(left)} onClick={() => move(left, true)} icon={<ArrowRightIcon className="rotate-90 @xl:rotate-0 rtl:@xl:rotate-180" />} />
          <IconButton variant="secondary" label={`Move to ${titles[0]}`} disabled={!count(right)} onClick={() => move(right, false)} icon={<ArrowLeftIcon className="rotate-90 @xl:rotate-0 rtl:@xl:rotate-180" />} />
        </div>
        <Pane title={titles[1]} items={right} ticked={ticked} onTick={tick} empty="Tick items and move them here." />
      </div>
      <p role="status" className="sr-only">{said}</p>
    </div>
  );
}
