"use client";

import * as React from "react";
import { ArrowLeftIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { EmptyState } from "./empty-state";
import { IconButton } from "./icon-button";
import { SearchField } from "./search-field";

export interface InboxItem {
  id: string;
  from: string;
  initials: string;
  avatar?: string;
  title: string;
  /** The first words, shown in the list. */
  preview: string;
  time: string;
  unread?: boolean;
}

export interface InboxPaneProps<T extends InboxItem> {
  items: T[];
  /** The open item, or null. */
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** Draws the open item. */
  children: (item: T) => React.ReactNode;
  /** Buttons above the open item, such as Archive. */
  actions?: (item: T) => React.ReactNode;
  label?: string;
  className?: string;
}

/** A list beside what is open. In a narrow place they take turns, with a way back. Up and down walk the list. */
export function InboxPane<T extends InboxItem>({ items, selected, onSelect, children, actions, label = "Inbox", className }: InboxPaneProps<T>) {
  const [q, setQ] = React.useState("");
  const list = React.useRef<HTMLUListElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);
  const t = q.trim().toLowerCase();
  const shown = items.filter((i) => !t || `${i.from} ${i.title} ${i.preview}`.toLowerCase().includes(t));
  const open = items.find((i) => i.id === selected);
  const unread = items.filter((i) => i.unread).length;
  const back = () => { const id = selected; onSelect(null); requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id ?? "")}"]`)?.focus()); };
  return (
    <section aria-label={label} className={cn("@container w-full overflow-hidden rounded-panel border border-card-border bg-card text-ink shadow-card", className)}>
      <div className="grid h-[36rem] grid-rows-[minmax(0,1fr)] @2xl:grid-cols-[20rem_minmax(0,1fr)]">
        <div className={cn("grid min-h-0 grid-rows-[auto_minmax(0,1fr)] border-rule @2xl:grid @2xl:border-e", open && "hidden")}>
          <div className="grid gap-3 border-b border-rule p-4">
            <h2 className="flex items-baseline justify-between font-semibold">{label}<span className="text-xs font-normal text-muted">{unread ? `${unread} unread` : "All read"}</span></h2>
            <SearchField value={q} onValueChange={setQ} placeholder="Search" aria-label={`Search ${label.toLowerCase()}`} />
          </div>
          <ul ref={list} className="grid content-start gap-1 overflow-y-auto p-2" onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            const all = [...list.current!.querySelectorAll<HTMLElement>("button")];
            const next = all[all.indexOf(document.activeElement as HTMLElement) + (e.key === "ArrowDown" ? 1 : -1)];
            if (next) { e.preventDefault(); next.focus(); }
          }}>
            {shown.map((i) => (
              <li key={i.id}>
                <button type="button" data-id={i.id} aria-current={i.id === selected || undefined} onClick={() => { onSelect(i.id); requestAnimationFrame(() => title.current?.offsetParent && list.current && !list.current.offsetParent && title.current.focus()); }}
                  className="flex w-full gap-3 rounded-input p-3 text-start hover:bg-paper-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current]:bg-accent-wash">
                  <Avatar src={i.avatar} fallback={i.initials} size="sm" />
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="flex items-baseline gap-2 text-sm"><span className={cn("truncate", i.unread ? "font-semibold" : "text-ink-2")}>{i.from}</span><span className="ms-auto shrink-0 text-xs text-muted">{i.time}</span></span>
                    <span className="flex items-center gap-2"><span className={cn("truncate text-sm", i.unread ? "font-medium" : "text-ink-2")}>{i.title}</span>{i.unread && <><span aria-hidden className="ms-auto size-2 shrink-0 rounded-full bg-accent" /><span className="sr-only">Unread</span></>}</span>
                    <span className="truncate text-xs text-muted">{i.preview}</span>
                  </span>
                </button>
              </li>
            ))}
            {!shown.length && <li className="px-3 py-8 text-center text-sm text-muted">{t ? `Nothing matches “${q.trim()}”.` : "Nothing here."}</li>}
          </ul>
        </div>
        <div className={cn("min-h-0 grid-rows-[auto_minmax(0,1fr)] @2xl:grid", open ? "grid" : "hidden")}>
          {open ? <>
            <div className="flex min-h-16 items-center gap-2 border-b border-rule px-4 py-3">
              <IconButton label="Back to the list" icon={<ArrowLeftIcon className="rtl:rotate-180" />} size="icon-sm" className="@2xl:hidden" onClick={back} />
              <h3 ref={title} tabIndex={-1} className="min-w-0 flex-1 truncate font-semibold outline-none">{open.title}</h3>
              {actions?.(open)}
            </div>
            <div key={open.id} tabIndex={0} role="region" aria-label={open.title} className="overflow-y-auto p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus @2xl:p-6">{children(open)}</div>
          </> : <div className="row-span-2 grid place-items-center p-8"><EmptyState title="Nothing open" description="Pick something from the list to read it here." /></div>}
        </div>
      </div>
    </section>
  );
}
