"use client";

import * as React from "react";
import { PlusIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { NativeSelect } from "./native-select";

export interface FilterField {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "select";
  /** Choices for a select field. */
  options?: string[];
}

export interface FilterRule {
  id: string;
  field: string;
  op: string;
  value: string;
}

export interface FilterGroup {
  /** Whether a row must meet every rule or any one of them. */
  match: "all" | "any";
  rules: FilterRule[];
}

const EMPTY = [["empty", "is empty"], ["filled", "is not empty"]] as const;
const OPS: Record<FilterField["type"], readonly (readonly [string, string])[]> = {
  text: [["has", "contains"], ["hasnt", "does not contain"], ["is", "is"], ["isnt", "is not"], ...EMPTY],
  number: [["is", "is"], ["over", "is over"], ["under", "is under"], ...EMPTY],
  date: [["is", "is on"], ["over", "is after"], ["under", "is before"], ...EMPTY],
  select: [["is", "is"], ["isnt", "is not"], ...EMPTY],
};
const needsValue = (op: string) => op !== "empty" && op !== "filled";
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** True when a row passes. Rules without a value yet are left out, so half-written filters hide nothing. */
export function matchesFilter(row: object, filter: FilterGroup, fields: FilterField[]) {
  const ready = filter.rules.filter((r) => !needsValue(r.op) || r.value.trim() !== "");
  if (!ready.length) return true;
  const test = (r: FilterRule) => {
    const type = fields.find((f) => f.key === r.field)?.type;
    const raw = (row as Record<string, unknown>)[r.field];
    const blank = raw === undefined || raw === null || raw === "";
    if (r.op === "empty") return blank;
    if (r.op === "filled") return !blank;
    if (blank) return r.op === "isnt" || r.op === "hasnt";
    // Dates compare as YYYY-MM-DD text, which sorts in date order.
    const [a, b] = type === "number" ? [Number(raw), Number(r.value)] : [(raw instanceof Date ? iso(raw) : String(raw)).toLowerCase(), r.value.trim().toLowerCase()];
    const cell = type === "date" ? String(a).slice(0, 10) : a;
    if (r.op === "is") return cell === b;
    if (r.op === "isnt") return cell !== b;
    if (r.op === "over") return cell > b;
    if (r.op === "under") return cell < b;
    return String(cell).includes(String(b)) === (r.op === "has");
  };
  return filter.match === "all" ? ready.every(test) : ready.some(test);
}

export interface FilterBuilderProps {
  fields: FilterField[];
  value: FilterGroup;
  onValueChange: (filter: FilterGroup) => void;
  className?: string;
}

/** Rules people put together themselves: a field, how to compare it, and a value. Pair it with `matchesFilter`, or send the rules to your API. */
export function FilterBuilder({ fields, value, onValueChange, className }: FilterBuilderProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const next = React.useRef(0);
  const prefix = React.useId();
  const { match, rules } = value;
  const set = (rules: FilterRule[]) => onValueChange({ ...value, rules });
  const patch = (id: string, p: Partial<FilterRule>) => set(rules.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const focus = (sel: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(sel)?.focus());
  const add = () => {
    const f = fields[0];
    const id = `${prefix}${next.current++}`;
    set([...rules, { id, field: f.key, op: OPS[f.type][0][0], value: "" }]);
    focus("li:last-child select[data-field]");
  };

  return (
    <div ref={root} className={cn("@container grid gap-3", className)}>
      {rules.length === 0 && <p className="text-sm text-muted">No filters. Everything is shown.</p>}
      {rules.length > 0 && (
        <ol aria-label="Filters" className="grid gap-3 @lg:gap-2">
          {rules.map((r, i) => {
            const f = fields.find((x) => x.key === r.field) ?? fields[0];
            return (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 @lg:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)_auto]">
                <span className="col-span-3 text-sm text-muted @lg:col-span-1">
                  {i === 0 ? "Where" : i === 1 ? (
                    <NativeSelect size="sm" aria-label="Match every filter or any" value={match} onChange={(e) => onValueChange({ ...value, match: e.target.value as FilterGroup["match"] })} wrapperClassName="w-[72px]" className="ps-2 pe-8">
                      <option value="all">and</option>
                      <option value="any">or</option>
                    </NativeSelect>
                  ) : match === "all" ? "and" : "or"}
                </span>
                <NativeSelect
                  data-field
                  size="sm"
                  aria-label={`Filter ${i + 1}, field`}
                  value={f.key}
                  onChange={(e) => { const to = fields.find((x) => x.key === e.target.value)!; patch(r.id, { field: to.key, op: OPS[to.type][0][0], value: "" }); }}
                >
                  {fields.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
                </NativeSelect>
                <NativeSelect size="sm" aria-label={`Filter ${i + 1}, comparison`} value={r.op} onChange={(e) => patch(r.id, { op: e.target.value })}>
                  {OPS[f.type].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </NativeSelect>
                <div className="order-last col-span-3 empty:hidden @lg:order-none @lg:col-span-1 @lg:empty:block">
                  {!needsValue(r.op) ? null : f.type === "select" ? (
                    <NativeSelect size="sm" aria-label={`Filter ${i + 1}, value`} value={r.value} onChange={(e) => patch(r.id, { value: e.target.value })} wrapperClassName="w-full">
                      <option value="">Pick one</option>
                      {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </NativeSelect>
                  ) : (
                    <Input inputSize="sm" type={f.type} aria-label={`Filter ${i + 1}, value`} placeholder={f.type === "text" ? "Value" : f.type === "number" ? "0" : undefined} value={r.value} onChange={(e) => patch(r.id, { value: e.target.value })} />
                  )}
                </div>
                <IconButton size="icon-sm" label={`Remove filter ${i + 1}`} icon={<XIcon />} onClick={() => { set(rules.filter((x) => x.id !== r.id)); focus("[data-add]"); }} />
              </li>
            );
          })}
        </ol>
      )}
      <div className="flex gap-2">
        <Button data-add type="button" size="sm" variant="secondary" onClick={add}><PlusIcon /> Add filter</Button>
        {rules.length > 0 && <Button type="button" size="sm" variant="ghost" onClick={() => { set([]); focus("[data-add]"); }}>Clear all</Button>}
      </div>
    </div>
  );
}
