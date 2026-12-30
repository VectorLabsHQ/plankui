"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { CheckIcon, ChevronsUpDownIcon, SearchIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { menuCheck, menuItem, menuLabel, menuPanel } from "./menu-styles";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  "aria-label"?: string;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/** A select with a search field, for long option lists. */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "Nothing found.",
  className,
  ...rest
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [inner, setInner] = React.useState(value);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const current = value ?? inner;
  const selected = options.find((o) => o.value === current);
  const list = options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()));

  // Keep the highlighted option in view while the arrow keys move through a long list.
  React.useEffect(() => { if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" }); }, [open, active, listId]);

  const pick = (o: ComboboxOption) => {
    setInner(o.value);
    onValueChange?.(o.value);
    setOpen(false);
    setQ("");
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { setOpen(o); if (o) setActive(Math.max(0, list.indexOf(selected!))); }}>
      <PopoverPrimitive.Trigger
        role="combobox"
        aria-expanded={open}
        {...rest}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-input border border-field-border bg-field px-3 text-sm shadow-field vx-glass",
          "hover:field-hover focus-visible:field-focus focus-visible:outline-none",
          className,
        )}
      >
        <span className={cn("truncate", !selected && "text-muted")}>{selected?.label ?? placeholder}</span>
        <ChevronsUpDownIcon className="size-4 shrink-0 text-muted" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner align="start" sideOffset={6} className="z-[450]">
        <PopoverPrimitive.Popup aria-label={rest["aria-label"] ?? placeholder} initialFocus={false} className={cn(menuPanel, "w-[var(--anchor-width)] min-w-56 p-0")}>
          <div className="flex items-center gap-2 border-b border-rule px-3">
            <SearchIcon className="size-4 text-muted" />
            <input
              autoFocus
              role="combobox"
              aria-expanded={list.length > 0}
              aria-controls={list.length ? listId : undefined}
              aria-activedescendant={list[active] ? `${listId}-${active}` : undefined}
              aria-autocomplete="list"
              value={q}
              onChange={(e) => { setQ(e.target.value); setActive(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
                if (e.key === "Enter" && list[active]) { e.preventDefault(); pick(list[active]); }
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none focus-visible:outline-none placeholder:text-muted"
            />
          </div>
          <p role="status" className={list.length ? "sr-only" : "px-3 py-8 text-center text-sm text-muted"}>{list.length ? "" : emptyText}</p>
          <ul id={listId} role="listbox" aria-label={rest["aria-label"] ?? placeholder} className={cn("max-h-64 overflow-y-auto p-2", !list.length && "hidden")}>
            {list.map((o, i) => (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={o.value === current}
                onMouseMove={() => setActive(i)}
                onClick={() => pick(o)}
                data-active={i === active}
                className={menuItem}
              >
                <span className="grid flex-1">
                  <span>{o.label}</span>
                  {o.description && <span className="text-xs text-muted">{o.description}</span>}
                </span>
                {o.value === current && <CheckIcon className={menuCheck} />}
              </li>
            ))}
          </ul>
        </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
