"use client";

import * as React from "react";
import { CheckIcon, ChevronsUpDownIcon, SearchIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { menuItem, menuLabel, menuPanel } from "./menu-styles";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
  /** Options with the same group sit under one heading. */
  group?: string;
  disabled?: boolean;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Most chips to show in the field; the rest become a count. */
  maxShown?: number;
  /** Most options people can pick. */
  max?: number;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

/** Pick several from a searchable list. Picks show as chips in the field, and the list stays open while people choose. */
export function MultiSelect({ options, value, defaultValue = [], onValueChange, placeholder = "Select…", searchPlaceholder = "Search…", emptyText = "Nothing found.", maxShown = 2, max, disabled, className, ...rest }: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [inner, setInner] = React.useState(defaultValue);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const id = React.useId();
  const list = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLDivElement>(null);
  const picked = value ?? inner;
  const chosen = options.filter((o) => picked.includes(o.value));
  const found = options.filter((o) => `${o.label} ${o.description ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  // Options of one group stay together, in the order the groups first appear.
  const groups = [...new Set(found.map((o) => o.group))];
  const shown = groups.flatMap((g) => found.filter((o) => o.group === g));
  const full = max !== undefined && picked.length >= max;
  const locked = (o: MultiSelectOption) => !!o.disabled || (full && !picked.includes(o.value));

  const commit = (next: string[]) => { setInner(next); onValueChange?.(next); };
  const toggle = (o: MultiSelectOption) => { if (!locked(o)) commit(picked.includes(o.value) ? picked.filter((v) => v !== o.value) : [...picked, o.value]); };
  const to = (i: number) => {
    setActive(i);
    requestAnimationFrame(() => list.current?.querySelector("[data-active=true]")?.scrollIntoView({ block: "nearest" }));
  };
  const free = shown.filter((o) => !o.disabled);
  const all = free.length > 0 && free.every((o) => picked.includes(o.value));

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) { setQ(""); setActive(0); } }}>
      <div ref={field} className={cn("relative w-full", className)}>
        <PopoverTrigger
          type="button"
          disabled={disabled}
          aria-label={`${rest["aria-label"] ?? placeholder}${chosen.length ? `, ${chosen.map((o) => o.label).join(", ")}` : ""}`}
          className={cn(
            "vx-glass flex h-9 w-full items-center gap-2 rounded-input border border-field-border bg-field pl-3 text-left text-sm shadow-field",
            "hover:field-hover focus-visible:field-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            chosen.length ? "pr-16 pl-1.5" : "pr-10", // plankui-allow S1: equal gap around the chips inside a 36 px field
          )}
        >
          {chosen.length === 0 && <span className="truncate text-muted">{placeholder}</span>}
          {chosen.slice(0, maxShown).map((o) => <span key={o.value} className="min-w-0 truncate rounded-sm bg-paper-3 px-2 leading-6 text-ink-2">{o.label}</span>)}
          {chosen.length > maxShown && <span className="shrink-0 tabular-nums text-muted">+{chosen.length - maxShown}</span>}
        </PopoverTrigger>
        {chosen.length > 0 && !disabled && (
          <button type="button" aria-label="Clear selection" onClick={() => commit([])} className="absolute right-9 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-sm text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus">
            <XIcon className="size-3.5" />
          </button>
        )}
        <ChevronsUpDownIcon aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </div>
      <PopoverContent align="start" sideOffset={6} className={cn(menuPanel, "max-w-[calc(100vw-2rem)] p-0")} style={{ width: Math.max(256, field.current?.offsetWidth ?? 0) }}>
        <div className="flex items-center gap-2 border-b border-rule px-4">
          <SearchIcon aria-hidden className="size-4 shrink-0 text-muted" />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={`${id}-list`}
            aria-activedescendant={shown[active] ? `${id}-${shown[active].value}` : undefined}
            aria-label={searchPlaceholder}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") to(Math.min(active + 1, shown.length - 1));
              else if (e.key === "ArrowUp") to(Math.max(active - 1, 0));
              else if (e.key === "Enter" && shown[active]) toggle(shown[active]);
              else if (e.key === "Backspace" && !q && picked.length) commit(picked.slice(0, -1));
              else return;
              e.preventDefault();
            }}
            placeholder={searchPlaceholder}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none focus-visible:outline-none placeholder:text-muted"
          />
        </div>
        <div ref={list} id={`${id}-list`} role="listbox" aria-multiselectable aria-label={rest["aria-label"] ?? placeholder} className="max-h-64 overflow-y-auto p-2">
          {shown.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">{emptyText}</p>}
          {groups.map((g) => (
            <div key={g ?? ""} role="group" aria-label={g}>
              {g && <p aria-hidden className={menuLabel}>{g}</p>}
              {shown.filter((o) => o.group === g).map((o) => {
                const i = shown.indexOf(o);
                const on = picked.includes(o.value);
                return (
                  <div
                    key={o.value}
                    id={`${id}-${o.value}`}
                    role="option"
                    aria-selected={on}
                    aria-disabled={locked(o) || undefined}
                    data-active={i === active}
                    onMouseMove={() => setActive(i)}
                    // Keep the caret in the search box.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggle(o)}
                    className={cn(menuItem, locked(o) && "opacity-50")}
                  >
                    <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-[calc(4px*var(--radius-factor))] border", on ? "border-transparent bg-accent text-accent-ink" : "border-[color:var(--control-border,var(--field-edge))]")}>
                      {on && <CheckIcon className="!size-3 !text-accent-ink" strokeWidth={3.5} />}
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate">{o.label}</span>
                      {o.description && <span className="text-xs font-normal text-muted">{o.description}</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex h-10 items-center justify-between gap-2 border-t border-rule px-2 text-sm">
          <span role="status" className="px-2 tabular-nums text-muted">{picked.length}{max !== undefined ? ` of ${max}` : ""} selected</span>
          {max === undefined && free.length > 0 && (
            <button
              type="button"
              onClick={() => commit(all ? picked.filter((v) => !free.some((o) => o.value === v)) : [...new Set([...picked, ...free.map((o) => o.value)])])}
              className="h-7 rounded-sm px-2 font-medium text-accent-wash-ink hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus"
            >
              {all ? "Clear all" : "Select all"}
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
