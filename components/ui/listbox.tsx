"use client";

import * as React from "react";
import { CheckIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface ListboxOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Options with the same group sit under one heading. Keep them next to each other. */
  group?: string;
}

export interface ListboxProps {
  options: ListboxOption[];
  /** The picked values. With one choice, a list of one. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Pick any number. */
  multiple?: boolean;
  name?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/** A list of choices that stays open on the page, for one pick or several. */
export function Listbox({ options, value, defaultValue = [], onValueChange, multiple, name, disabled, className, ...rest }: ListboxProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const picked = value ?? own;
  const id = React.useId();
  const first = options.findIndex((o) => picked.includes(o.value) && !o.disabled);
  const [at, setAt] = React.useState(first >= 0 ? first : options.findIndex((o) => !o.disabled));
  const typed = React.useRef({ text: "", when: 0 });
  const list = React.useRef<HTMLDivElement>(null);
  const change = (next: string[]) => { setOwn(next); onValueChange?.(next); };
  const pick = (i: number) => {
    const o = options[i];
    if (!o || o.disabled || disabled) return;
    setAt(i);
    change(!multiple ? [o.value] : picked.includes(o.value) ? picked.filter((v) => v !== o.value) : [...picked, o.value]);
  };
  const go = (from: number, dir: 1 | -1) => {
    for (let i = from; i >= 0 && i < options.length; i += dir) if (!options[i].disabled) {
      setAt(i);
      // With one choice the pick follows the keys, as in a radio group.
      if (!multiple) pick(i);
      list.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" });
      return;
    }
  };
  const row = (o: ListboxOption, i: number) => {
    const on = picked.includes(o.value);
    return (
      <div key={o.value} id={`${id}-${i}`} data-i={i} role="option" aria-selected={on} aria-disabled={o.disabled || undefined} onClick={() => pick(i)}
        className={cn("flex cursor-pointer items-center gap-3 rounded-input px-3 py-2 text-sm text-ink [&_svg]:size-4", on ? "bg-accent-wash text-accent-wash-ink" : "hover:bg-paper-3", o.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent", i === at && "group-focus-visible/list:outline-2 group-focus-visible/list:-outline-offset-2 group-focus-visible/list:outline-focus")}>
        {o.icon && <span aria-hidden className="shrink-0">{o.icon}</span>}
        <span className="grid min-w-0 flex-1"><span className="font-medium">{o.label}</span>{o.description && <span className={cn("text-xs", !on && "text-muted")}>{o.description}</span>}</span>
        <CheckIcon aria-hidden className={cn("shrink-0", !on && "invisible")} />
      </div>
    );
  };
  const groups: { name?: string; rows: [ListboxOption, number][] }[] = [];
  options.forEach((o, i) => { const g = groups.at(-1); if (g && g.name === o.group) g.rows.push([o, i]); else groups.push({ name: o.group, rows: [[o, i]] }); });
  return (
    <>
      <div
        ref={list}
        role="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-multiselectable={multiple || undefined}
        aria-disabled={disabled || undefined}
        aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
        {...rest}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "ArrowDown") go(at + 1, 1);
          else if (e.key === "ArrowUp") go(at - 1, -1);
          else if (e.key === "Home") go(0, 1);
          else if (e.key === "End") go(options.length - 1, -1);
          else if (e.key === "Enter" || (e.key === " " && Date.now() - typed.current.when > 600)) pick(at);
          else if (multiple && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
            const all = options.filter((o) => !o.disabled).map((o) => o.value);
            change(all.every((v) => picked.includes(v)) ? [] : all);
          } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
            const t = typed.current;
            const text = (Date.now() - t.when > 600 ? "" : t.text) + e.key.toLowerCase();
            typed.current = { text, when: Date.now() };
            // The same letter again walks through the names that start with it.
            const start = text.length === 1 ? at + 1 : at;
            const hit = options.map((_, i) => (start + i) % options.length).find((i) => !options[i].disabled && options[i].label.toLowerCase().startsWith(text));
            if (hit !== undefined) go(hit, 1);
          } else return;
          e.preventDefault();
        }}
        className={cn("group/list grid max-h-80 w-full content-start gap-1 overflow-y-auto rounded-card border border-card-border bg-card p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", disabled && "opacity-60", className)}
      >
        {groups.map((g, n) => g.name
          ? <div key={g.name} role="group" aria-labelledby={`${id}-g${n}`} className="grid gap-1"><p id={`${id}-g${n}`} role="presentation" className="px-3 pt-2 text-xs font-medium text-muted">{g.name}</p>{g.rows.map(([o, i]) => row(o, i))}</div>
          : g.rows.map(([o, i]) => row(o, i)))}
      </div>
      {name && picked.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
    </>
  );
}
