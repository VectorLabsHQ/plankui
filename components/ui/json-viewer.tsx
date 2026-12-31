"use client";

import * as React from "react";
import { CheckIcon, ChevronRightIcon, CopyIcon, SearchIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

type Path = (string | number)[];
interface Row { path: Path; id: string; name: string | number | null; value: unknown; depth: number; size: number | null; close?: boolean }

/** A path as you would write it in code: user.tags[0], or user["first name"]. */
export function pathText(path: Path) {
  return path.map((k, i) => (typeof k === "number" ? `[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? (i ? `.${k}` : k) : `[${JSON.stringify(k)}]`)).join("");
}

const isBox = (v: unknown): v is object => typeof v === "object" && v !== null;
const entries = (v: object): [string | number, unknown][] => (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v));
const idOf = (p: Path) => JSON.stringify(p);

/** Ids of the values whose name or text holds `q`, in reading order. */
export function findInJson(data: unknown, q: string) {
  const out: Path[] = [];
  const needle = q.trim().toLowerCase();
  const walk = (v: unknown, path: Path) => {
    const key = path.at(-1);
    if (needle && ((typeof key === "string" && key.toLowerCase().includes(needle)) || (!isBox(v) && String(v).toLowerCase().includes(needle)))) out.push(path);
    if (isBox(v)) for (const [k, x] of entries(v)) walk(x, [...path, k]);
  };
  walk(data, []);
  return out;
}

export interface JsonViewerProps {
  /** Anything JSON can hold. */
  data: unknown;
  /** Levels open at first. */
  defaultDepth?: number;
  label?: string;
  className?: string;
}

function Value({ v }: { v: unknown }) {
  if (typeof v === "string") return <span className="whitespace-pre-wrap text-success-wash-ink [overflow-wrap:anywhere]">{JSON.stringify(v)}</span>;
  if (typeof v === "number") return <span className="text-accent-wash-ink">{String(v)}</span>;
  return <span className="text-warning-wash-ink">{String(v)}</span>;
}

/** JSON people can read: fold it, search it, and copy the path to any value. */
export function JsonViewer({ data, defaultDepth = 2, label = "JSON", className }: JsonViewerProps) {
  const [flipped, setFlipped] = React.useState<Record<string, boolean>>({});
  const [q, setQ] = React.useState("");
  const [at, setAt] = React.useState(0);
  const [copied, setCopied] = React.useState("");
  const box = React.useRef<HTMLDivElement>(null);
  const hits = React.useMemo(() => findInJson(data, q), [data, q]);
  const hitIds = React.useMemo(() => new Set(hits.map(idOf)), [hits]);
  // A match inside a folded value opens everything above it.
  const above = React.useMemo(() => new Set(hits.flatMap((p) => p.map((_, i) => idOf(p.slice(0, i))))), [hits]);
  const isOpen = (id: string, depth: number) => above.has(id) || (flipped[id] ?? depth < defaultDepth);

  const rows: Row[] = [];
  const add = (value: unknown, path: Path) => {
    const id = idOf(path), depth = path.length, name = path.at(-1) ?? null;
    const size = isBox(value) ? entries(value).length : null;
    rows.push({ path, id, name, value, depth, size });
    if (isBox(value) && size && isOpen(id, depth)) {
      for (const [k, x] of entries(value)) add(x, [...path, k]);
      rows.push({ path, id: `${id}/`, name: null, value, depth, size, close: true });
    }
  };
  add(data, []);

  const now = hits.length ? idOf(hits[at % hits.length]) : null;
  const copy = (id: string, text: string) => navigator.clipboard?.writeText(text).then(() => { setCopied(id); window.setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1500); });
  const step = (by: number) => {
    if (!hits.length) return;
    const to = (at + by + hits.length) % hits.length;
    setAt(to);
    requestAnimationFrame(() => box.current?.querySelector("[data-now=true]")?.scrollIntoView({ block: "nearest" }));
  };

  return (
    <section aria-label={label} className={cn("vx-glass w-full overflow-hidden rounded-card border border-card-border bg-card text-ink shadow-card", className)}>
      <div className="flex items-center gap-2 border-b border-rule py-2 ps-4 pe-2">
        <SearchIcon aria-hidden className="size-4 shrink-0 text-muted" />
        <input
          aria-label={`Search ${label}`}
          placeholder="Search names and values"
          value={q}
          onChange={(e) => { setQ(e.target.value); setAt(0); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); } }}
          className="h-8 min-w-0 flex-1 rounded-sm bg-transparent text-sm placeholder:text-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
        />
        <span role="status" className="shrink-0 text-xs tabular-nums text-muted">{q.trim() ? (hits.length ? `${(at % hits.length) + 1} of ${hits.length}` : "No match") : ""}</span>
        <Button type="button" size="sm" variant="ghost" onClick={() => copy("all", JSON.stringify(data, null, 2) ?? "")}>{copied === "all" ? <CheckIcon /> : <CopyIcon />} {copied === "all" ? "Copied" : "Copy all"}</Button>
      </div>
      <div ref={box} dir="ltr" tabIndex={0} role="region" aria-label={`${label}, contents`} className="max-h-96 overflow-auto py-2 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
        {rows.map((r) => {
          const array = Array.isArray(r.value);
          if (r.close) return <div key={r.id} className="px-4 text-muted" style={{ paddingLeft: 16 + r.depth * 16 + 20 }}>{array ? "]" : "}"}</div>;
          const open = !!r.size && isOpen(r.id, r.depth);
          return (
            <div key={r.id} data-now={r.id === now} className={cn("group/row flex items-start pe-2 hover:bg-paper-2", hitIds.has(r.id) && "bg-warning-wash", r.id === now && "shadow-[inset_2px_0_0_var(--warning)]")} style={{ paddingLeft: 16 + r.depth * 16 }}>
              {r.size ? (
                <button type="button" aria-expanded={open} aria-label={r.path.length ? pathText(r.path) : label} onClick={() => setFlipped((s) => ({ ...s, [r.id]: !open }))} className="grid h-6 w-5 shrink-0 place-items-center rounded-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
                  <ChevronRightIcon className={cn("size-3 transition-transform duration-[var(--dur-short)]", open && "rotate-90")} />
                </button>
              ) : <span className="w-5 shrink-0" />}
              <span className="min-w-0 flex-1">
                {r.name !== null && <><span className={typeof r.name === "number" ? "text-muted" : "font-medium"}>{r.name}</span><span className="text-muted">: </span></>}
                {r.size === null ? <Value v={r.value} /> : <span className="text-muted">{open ? (array ? "[" : "{") : r.size ? `${array ? "[" : "{"} ${r.size} ${array ? (r.size === 1 ? "item" : "items") : r.size === 1 ? "field" : "fields"} ${array ? "]" : "}"}` : array ? "[]" : "{}"}</span>}
              </span>
              {r.path.length > 0 && (
                <button type="button" aria-label={copied === r.id ? "Copied" : `Copy path ${pathText(r.path)}`} onClick={() => copy(r.id, pathText(r.path))} className="grid size-6 shrink-0 place-items-center rounded-sm text-muted opacity-0 hover:text-ink focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus group-hover/row:opacity-100 pointer-coarse:opacity-100">
                  {copied === r.id ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
