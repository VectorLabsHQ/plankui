"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Input, type InputProps } from "./input";
import { menuItem, menuLabel, menuPanel } from "./menu-styles";
import { Spinner } from "./spinner";

export interface AutocompleteOption {
  value: string;
  description?: string;
  /** Options with the same group sit under one heading. */
  group?: string;
}

export interface AutocompleteProps extends Omit<InputProps, "value" | "defaultValue" | "onSelect"> {
  options: readonly (string | AutocompleteOption)[];
  value?: string;
  defaultValue?: string;
  /** Called with the text on every keystroke and on every pick. */
  onValueChange?: (value: string) => void;
  /** Called when people pick a suggestion, not when they type. */
  onPick?: (option: AutocompleteOption) => void;
  /** Turn off when the options already come filtered, such as from a server. */
  filter?: boolean;
  /** Letters needed before suggestions show. 0 shows them on focus. */
  minLength?: number;
  /** Most suggestions to show. */
  limit?: number;
  /** Shows a spinner while suggestions load. */
  loading?: boolean;
  /** Shown when nothing matches. Left out, the list just closes. */
  emptyText?: string;
}

/** A text field that suggests as people type. They can pick a suggestion or keep their own words. */
export const Autocomplete = React.forwardRef<HTMLInputElement, AutocompleteProps>(function Autocomplete(
  { options, value, defaultValue = "", onValueChange, onPick, filter = true, minLength = 1, limit = 8, loading, emptyText, className, trailing, onKeyDown, onFocus, onBlur, onClick, ...props },
  ref,
) {
  const [inner, setInner] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const text = value ?? inner;
  const q = text.trim().toLowerCase();

  const found = options
    .map((o): AutocompleteOption => (typeof o === "string" ? { value: o } : o))
    .filter((o) => !filter || `${o.value} ${o.description ?? ""}`.toLowerCase().includes(q))
    .slice(0, limit);
  // Options of one group stay together, in the order the groups first appear.
  const groups = [...new Set(found.map((o) => o.group))];
  const shown = groups.flatMap((g) => found.filter((o) => o.group === g));
  const ready = open && !props.disabled && !props.readOnly && q.length >= minLength;
  const listed = ready && shown.length > 0;
  const empty = ready && !loading && shown.length === 0 && !!emptyText;
  // Options can change under the highlight, such as when a server answers.
  const at = active < shown.length ? active : -1;

  // The list sits in the browser's top layer, so a card or dialog around the field never cuts it off.
  const visible = listed || empty;
  React.useLayoutEffect(() => {
    const panel = list.current;
    if (!visible || !panel) return;
    panel.showPopover?.();
    const place = () => {
      const f = root.current!.getBoundingClientRect();
      const below = window.innerHeight - f.bottom - 12;
      const above = f.top - 12;
      const up = below < Math.min(panel.scrollHeight, 288) && above > below;
      Object.assign(panel.style, {
        left: `${f.left}px`, width: `${f.width}px`, maxHeight: `${Math.min(288, Math.max(up ? above : below, 96))}px`,
        top: up ? "auto" : `${f.bottom + 4}px`, bottom: up ? `${window.innerHeight - f.top + 4}px` : "auto",
      });
    };
    // Caught on its way down, so Escape closes the list and not the dialog around it.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      setActive(-1);
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.addEventListener("keydown", escape, true);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("keydown", escape, true);
    };
  }, [visible, shown.length]);

  const commit = (next: string) => { setInner(next); onValueChange?.(next); };
  const pick = (o: AutocompleteOption) => { commit(o.value); onPick?.(o); setOpen(false); setActive(-1); };
  const to = (i: number) => {
    setActive(i);
    requestAnimationFrame(() => list.current?.querySelector("[data-active=true]")?.scrollIntoView({ block: "nearest" }));
  };

  return (
    <div ref={root} className={cn("relative w-full", className)}>
      <Input
        autoComplete="off"
        {...props}
        ref={ref}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={listed}
        aria-controls={listed ? `${id}-list` : undefined}
        aria-activedescendant={listed && at >= 0 ? `${id}-${at}` : undefined}
        aria-busy={loading || undefined}
        value={text}
        // Input changes its markup when it gains a trailing part, which would drop the focus. So the place is kept ready.
        trailing={loading ? <Spinner className="size-4" /> : trailing ?? (loading === undefined ? undefined : <span />)}
        onChange={(e) => { commit(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={(e) => { onFocus?.(e); setOpen(true); }}
        onClick={(e) => { onClick?.(e); setOpen(true); }}
        onBlur={(e) => { onBlur?.(e); setOpen(false); setActive(-1); }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          // Enter and the arrows belong to the keyboard's own list while a word is being composed.
          if (e.defaultPrevented || e.nativeEvent.isComposing) return;
          if (e.key === "ArrowDown" && !open) setOpen(true);
          else if (e.key === "ArrowDown" && listed) to((at + 1) % shown.length);
          else if (e.key === "ArrowUp" && listed) to(at <= 0 ? shown.length - 1 : at - 1);
          else if (e.key === "Enter" && listed && at >= 0) pick(shown[at]);
          else return;
          e.preventDefault();
        }}
      />
      {visible && (
        <div
          ref={list}
          popover="manual"
          className={cn(menuPanel, "fixed right-auto m-0 min-w-0 overflow-y-auto")}
          // Keep the caret in the field.
          onMouseDown={(e) => e.preventDefault()}
        >
          {empty && <p className="px-2 py-4 text-center text-sm text-muted">{emptyText}</p>}
          {listed && (
            <div id={`${id}-list`} role="listbox" aria-label="Suggestions">
              {groups.map((g) => (
                <div key={g ?? ""} role={g ? "group" : "presentation"} aria-label={g}>
                  {g && <p aria-hidden className={menuLabel}>{g}</p>}
                  {shown.map((o, i) => o.group === g && (
                    <div
                      key={i}
                      id={`${id}-${i}`}
                      role="option"
                      aria-selected={i === at}
                      data-active={i === at}
                      onMouseMove={() => setActive(i)}
                      onClick={() => pick(o)}
                      className={menuItem}
                    >
                      <span className="grid min-w-0 flex-1">
                        <span className="truncate">{o.value}</span>
                        {o.description && <span className="truncate text-xs font-normal text-muted">{o.description}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <span role="status" className="sr-only">{listed ? `${shown.length} ${shown.length === 1 ? "suggestion" : "suggestions"}` : empty ? emptyText : ""}</span>
    </div>
  );
});
