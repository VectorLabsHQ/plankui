"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { fieldBase } from "./input";

export interface MentionPerson {
  id: string;
  name: string;
  /** A second line, such as a role or handle. */
  detail?: string;
  src?: string;
}

export interface MentionInputProps {
  people: MentionPerson[];
  value?: string;
  defaultValue?: string;
  /** Called on every change with the text and the ids mentioned in it. */
  onValueChange?: (text: string, mentioned: string[]) => void;
  label: string;
  placeholder?: string;
  rows?: number;
  className?: string;
}

/** A text box where @ opens a list of people. Arrow keys move, Enter or Tab picks, Escape closes. */
export function MentionInput({ people, value, defaultValue = "", onValueChange, label, placeholder = "Write a comment. Type @ to mention someone.", rows = 3, className }: MentionInputProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const text = value ?? inner;
  const [query, setQuery] = React.useState<{ at: number; q: string } | null>(null);
  const [active, setActive] = React.useState(0);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const caret = React.useRef<number | null>(null);
  const id = React.useId();

  const matches = query ? people.filter((p) => `${p.name} ${p.detail ?? ""}`.toLowerCase().includes(query.q.toLowerCase())).slice(0, 5) : [];
  const open = matches.length > 0;

  React.useLayoutEffect(() => {
    if (caret.current === null) return;
    area.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const change = (next: string) => {
    setInner(next);
    onValueChange?.(next, people.filter((p) => next.includes(`@${p.name}`)).map((p) => p.id));
  };
  const look = (el: HTMLTextAreaElement) => {
    // An @ starts a mention at the start of the text or after a space.
    const found = /(?:^|\s)@([^\s@]*)$/.exec(el.value.slice(0, el.selectionStart));
    setQuery(found ? { at: el.selectionStart - found[1].length - 1, q: found[1] } : null);
    setActive(0);
  };
  const pick = (p: MentionPerson) => {
    if (!query) return;
    const before = `${text.slice(0, query.at)}@${p.name} `;
    caret.current = before.length;
    change(before + text.slice(query.at + 1 + query.q.length).replace(/^ /, ""));
    setQuery(null);
    area.current?.focus();
  };

  return (
    <div className={cn("relative", className)}>
      <textarea
        ref={area}
        rows={rows}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open ? `${id}-${matches[active]?.id}` : undefined}
        placeholder={placeholder}
        value={text}
        onChange={(e) => { change(e.target.value); look(e.target); }}
        onClick={(e) => look(e.currentTarget)}
        onBlur={() => setQuery(null)}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setActive((active + (e.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length);
          } else if (e.key === "Enter" || e.key === "Tab") {
            e.preventDefault();
            pick(matches[active]);
          } else if (e.key === "Escape") {
            e.stopPropagation();
            setQuery(null);
          }
        }}
        className={cn(fieldBase, "block resize-none px-3 py-2 leading-6")}
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label="People"
        hidden={!open}
        className="vx-glass vx-fade-up absolute inset-x-0 top-full z-20 mt-2 max-w-72 rounded-tile border border-pop-border bg-pop p-2 shadow-pop"
      >
        {matches.map((p, i) => (
          <li
            key={p.id}
            id={`${id}-${p.id}`}
            role="option"
            aria-selected={i === active}
            // mousedown fires before blur, which would close the list first.
            onMouseDown={(e) => { e.preventDefault(); pick(p); }}
            onMouseEnter={() => setActive(i)}
            className={cn("flex cursor-pointer items-center gap-3 rounded-[max(0px,calc(16px*var(--radius-factor)-9px))] px-2 py-2 text-sm", i === active && "bg-paper-3")}
          >
            <Avatar fallback={p.name.split(" ").map((n) => n[0]).join("").slice(0, 2)} src={p.src} size="sm" />
            <span className="grid min-w-0">
              <span className="truncate font-medium">{p.name}</span>
              {p.detail && <span className="truncate text-xs text-muted">{p.detail}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
