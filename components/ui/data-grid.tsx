"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ChevronRightIcon, ColumnsIcon, EllipsisIcon, EyeOffIcon, PinIcon, PinOffIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";
import { ariaSort } from "./table";

export interface GridColumn<T> {
  key: keyof T & string;
  header: string;
  /** Render the cell; defaults to the raw value. */
  cell?: (row: T) => React.ReactNode;
  /** Starting width in pixels. */
  width?: number;
  minWidth?: number;
  align?: "left" | "right";
  sortable?: boolean;
  /** Stays in view while the other columns scroll sideways. */
  pinned?: boolean;
  /** Set to false for a column people must always see. */
  hideable?: boolean;
}

export interface DataGridProps<T extends { id: string | number }> {
  rows: T[];
  columns: GridColumn<T>[];
  /** Name of the table, read out by screen readers. */
  label: string;
  /** Put rows under a heading for each value of this column. */
  groupBy?: keyof T & string;
  /** More about a row, shown under it when it is opened. */
  renderDetail?: (row: T) => React.ReactNode;
  /** Height of an opened detail, in pixels. */
  detailHeight?: number;
  /** Height of the grid, in pixels. It scrolls inside. */
  height?: number;
  rowHeight?: number;
  title?: React.ReactNode;
  className?: string;
}

type Line<T> = { kind: "group"; id: string; name: string; count: number } | { kind: "row"; id: string; row: T } | { kind: "detail"; id: string; row: T };

/** Index of the last line that starts at or above `y`. */
export function lineAt(tops: number[], y: number) {
  let lo = 0, hi = tops.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (tops[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const EXPANDER = 44;
const MAX = 640;
// Pinned cells and the header sit over scrolling content, so they need a solid ground in every style.
const solid = "[background:linear-gradient(var(--grid-tint,transparent),var(--grid-tint,transparent)),linear-gradient(var(--card),var(--card)),var(--paper)]"; // taste-skill-ignore: flat colours stacked as layers, no fade
const tint = { "--grid-tint": "color-mix(in oklab, var(--ink) 4%, transparent)" } as React.CSSProperties;

/**
 * A table for long, wide data. Columns resize, move, pin and hide; rows group and open.
 * Only the rows in view are drawn, so thousands stay quick.
 */
export function DataGrid<T extends { id: string | number }>({ rows, columns, label, groupBy, renderDetail, detailHeight = 160, height = 440, rowHeight = 44, title, className }: DataGridProps<T>) {
  const [widths, setWidths] = React.useState<Record<string, number>>({});
  const [order, setOrder] = React.useState<string[]>(() => columns.map((c) => c.key));
  const [hidden, setHidden] = React.useState<Set<string>>(new Set());
  const [pins, setPins] = React.useState<Record<string, boolean>>({});
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const [closed, setClosed] = React.useState<Set<string>>(new Set());
  const [opened, setOpened] = React.useState<Set<string>>(new Set());
  const [top, setTop] = React.useState(0);
  const [said, setSaid] = React.useState("");

  const widthOf = (c: GridColumn<T>) => widths[c.key] ?? c.width ?? 160;
  const minOf = (c: GridColumn<T>) => c.minWidth ?? 80;
  const isPinned = (c: GridColumn<T>) => pins[c.key] ?? !!c.pinned;
  // Columns added later go last; pinned ones always come first.
  const sorted = [...columns].sort((a, b) => {
    const at = (c: GridColumn<T>) => { const i = order.indexOf(c.key); return i < 0 ? order.length + columns.indexOf(c) : i; };
    return Number(isPinned(b)) - Number(isPinned(a)) || at(a) - at(b);
  });
  const shown = sorted.filter((c) => !hidden.has(c.key));

  const { lines, tops, total } = React.useMemo(() => {
    let data = rows;
    if (sort) {
      data = [...rows].sort((a, b) => {
        const x = a[sort.key as keyof T], y = b[sort.key as keyof T];
        const c = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), undefined, { numeric: true });
        return sort.dir === "asc" ? c : -c;
      });
    }
    const lines: Line<T>[] = [];
    const add = (row: T) => {
      const id = String(row.id);
      lines.push({ kind: "row", id, row });
      if (renderDetail && opened.has(id)) lines.push({ kind: "detail", id: `${id}-detail`, row });
    };
    if (groupBy) {
      const groups = new Map<string, T[]>();
      for (const r of data) {
        const name = String(r[groupBy] ?? "");
        const list = groups.get(name);
        if (list) list.push(r);
        else groups.set(name, [r]);
      }
      for (const [name, list] of [...groups].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))) {
        lines.push({ kind: "group", id: `group-${name}`, name, count: list.length });
        if (!closed.has(name)) list.forEach(add);
      }
    } else data.forEach(add);
    const tops: number[] = [];
    let y = 0;
    for (const l of lines) {
      tops.push(y);
      y += l.kind === "detail" ? detailHeight : rowHeight;
    }
    return { lines, tops, total: y };
    // renderDetail is usually written inline, so only its presence counts.
  }, [rows, sort, groupBy, closed, opened, !!renderDetail, detailHeight, rowHeight]);

  const first = Math.max(0, lineAt(tops, top) - 4);
  const last = Math.min(lines.length, lineAt(tops, top + height) + 5);

  const lead = renderDetail ? EXPANDER : 0;
  const template = [renderDetail && `${EXPANDER}px`, ...shown.map((c, i) => (i === shown.length - 1 ? `minmax(${widthOf(c)}px, 1fr)` : `${widthOf(c)}px`))].filter(Boolean).join(" ");
  const pinnedCount = shown.filter(isPinned).length;
  const place = (i: number): React.CSSProperties | undefined => (i < pinnedCount ? { insetInlineStart: lead + shown.slice(0, i).reduce((n, c) => n + widthOf(c), 0) } : undefined);
  const pinClass = (i: number) => (i < pinnedCount ? cn("sticky z-10", solid, i === pinnedCount - 1 && "border-e border-rule") : "");

  const flip = (set: React.Dispatch<React.SetStateAction<Set<string>>>, key: string) =>
    set((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n; });
  const resize = (c: GridColumn<T>, w: number) => setWidths((s) => ({ ...s, [c.key]: Math.round(Math.min(MAX, Math.max(minOf(c), w))) }));
  const move = (c: GridColumn<T>, by: -1 | 1) => {
    const other = shown[shown.indexOf(c) + by];
    const keys = sorted.map((x) => x.key);
    const a = keys.indexOf(c.key), b = keys.indexOf(other.key);
    keys.splice(b, 0, ...keys.splice(a, 1));
    setOrder(keys);
    setSaid(`${c.header} is now column ${shown.indexOf(other) + 1}`);
  };
  const canMove = (i: number, by: -1 | 1) => !!shown[i + by] && isPinned(shown[i + by]) === isPinned(shown[i]);

  const drag = (c: GridColumn<T>) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    const from = e.clientX, start = el.parentElement!.offsetWidth;
    const flip = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => resize(c, start + (ev.clientX - from) * flip);
    const stop = () => { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerup", stop); el.removeEventListener("pointercancel", stop); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
  };

  return (
    <div className={cn("grid w-full min-w-0 gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">{title}</div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="secondary"><ColumnsIcon /> Columns</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {sorted.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.key}
                checked={!hidden.has(c.key)}
                disabled={c.hideable === false || (shown.length === 1 && !hidden.has(c.key))}
                onCheckedChange={() => flip(setHidden, c.key)}
              >
                {c.header}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div
        tabIndex={0}
        role="table"
        aria-label={label}
        aria-rowcount={lines.length + 1}
        aria-colcount={shown.length + (renderDetail ? 1 : 0)}
        onScroll={(e) => setTop(e.currentTarget.scrollTop)}
        className="vx-glass overflow-auto overscroll-contain rounded-card border border-card-border bg-card text-sm focus-visible:outline-2 focus-visible:outline-focus"
        style={{ maxHeight: height }}
      >
        <div className="min-w-fit">
          <div role="rowgroup" className="sticky top-0 z-20">
            <div role="row" aria-rowindex={1} className={cn("grid h-11 border-b border-rule", solid)} style={{ gridTemplateColumns: template, ...tint }}>
              {renderDetail && <div role="columnheader" className={cn("sticky start-0 z-10", solid)}><span className="sr-only">Details</span></div>}
              {shown.map((c, i) => {
                const dir = sort?.key === c.key ? sort.dir : false;
                return (
                  <div
                    key={c.key}
                    role="columnheader"
                    aria-colindex={i + 1 + (renderDetail ? 1 : 0)}
                    aria-sort={c.sortable ? ariaSort(dir) : undefined}
                    className={cn("group/head relative flex min-w-0 items-center gap-1 ps-3 pe-2 font-medium text-muted", pinClass(i))}
                    style={place(i)}
                  >
                    <span className={cn("flex min-w-0 flex-1 items-center gap-1", c.align === "right" && "justify-end")}>
                      <span className="truncate">{c.header}</span>
                      {dir && (dir === "asc" ? <ArrowUpIcon aria-hidden className="size-3.5 shrink-0 text-ink" /> : <ArrowDownIcon aria-hidden className="size-3.5 shrink-0 text-ink" />)}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={`${c.header} column options`}
                        className="grid size-6 shrink-0 place-items-center rounded-sm hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus data-[state=open]:bg-paper-3"
                      >
                        <EllipsisIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {c.sortable && (
                          <>
                            <DropdownMenuItem onSelect={() => setSort({ key: c.key, dir: "asc" })}><ArrowUpIcon /> Sort ascending</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setSort({ key: c.key, dir: "desc" })}><ArrowDownIcon /> Sort descending</DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem disabled={!canMove(i, -1)} onSelect={() => move(c, -1)}><ArrowLeftIcon className="rtl:rotate-180" /> Move earlier</DropdownMenuItem>
                        <DropdownMenuItem disabled={!canMove(i, 1)} onSelect={() => move(c, 1)}><ArrowRightIcon className="rtl:rotate-180" /> Move later</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setPins((p) => ({ ...p, [c.key]: !isPinned(c) }))}>{isPinned(c) ? <><PinOffIcon /> Unpin</> : <><PinIcon /> Pin to the left</>}</DropdownMenuItem>
                        <DropdownMenuItem disabled={c.hideable === false || shown.length === 1} onSelect={() => flip(setHidden, c.key)}><EyeOffIcon /> Hide</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <div
                      role="separator"
                      tabIndex={0}
                      aria-orientation="vertical"
                      aria-label={`Resize ${c.header}`}
                      aria-valuenow={widthOf(c)}
                      aria-valuemin={minOf(c)}
                      aria-valuemax={MAX}
                      onPointerDown={drag(c)}
                      onDoubleClick={() => setWidths((s) => { const n = { ...s }; delete n[c.key]; return n; })}
                      onKeyDown={(e) => {
                        const step = e.shiftKey ? 48 : 8;
                        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                        e.preventDefault();
                        resize(c, widthOf(c) + ((e.key === "ArrowRight") === (getComputedStyle(e.currentTarget).direction !== "rtl") ? step : -step));
                      }}
                      className="absolute inset-y-0 end-0 flex w-2 cursor-col-resize touch-none justify-end py-3 outline-none after:w-px after:bg-rule-2 after:content-[''] hover:py-0 hover:after:w-0.5 hover:after:bg-accent focus-visible:py-0 focus-visible:after:w-0.5 focus-visible:after:bg-accent"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div role="rowgroup" className="relative" style={{ height: lines.length ? total : undefined }}>
            {lines.length === 0 && <p role="row" className="px-3 py-10 text-center text-muted"><span role="cell">No rows yet.</span></p>}
            {lines.slice(first, last).map((l, n) => {
              const i = first + n;
              const style = { top: tops[i], height: l.kind === "detail" ? detailHeight : rowHeight };
              if (l.kind === "group") {
                const open = !closed.has(l.name);
                return (
                  <div key={l.id} role="row" aria-rowindex={i + 2} className={cn("absolute inset-x-0 border-b border-rule", solid)} style={{ ...style, ...tint }}>
                    <div role="cell" aria-colspan={shown.length + (renderDetail ? 1 : 0)} className="sticky start-0 flex h-full w-fit items-center px-2">
                      <button type="button" aria-expanded={open} onClick={() => flip(setClosed, l.name)} className="flex h-8 items-center gap-2 rounded-sm px-2 font-semibold hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus">
                        <ChevronRightIcon aria-hidden className={cn("rtl:-scale-x-100 size-4 text-muted transition-transform duration-[var(--dur-micro)]", open && "rotate-90 rtl:-rotate-90")} />
                        {l.name || "None"}
                        <span className="font-normal tabular-nums text-muted">{l.count.toLocaleString()}</span>
                      </button>
                    </div>
                  </div>
                );
              }
              if (l.kind === "detail") {
                return (
                  <div key={l.id} role="row" aria-rowindex={i + 2} className="absolute inset-x-0 overflow-auto border-b border-rule bg-paper-2" style={style}>
                    <div role="cell" aria-colspan={shown.length + 1} className="sticky start-0 w-fit max-w-full p-4">{renderDetail!(l.row)}</div>
                  </div>
                );
              }
              const open = opened.has(l.id);
              return (
                <div
                  key={l.id}
                  role="row"
                  aria-rowindex={i + 2}
                  className="absolute inset-x-0 grid border-b border-rule hover:bg-[var(--grid-tint)] hover:[--grid-tint:color-mix(in_oklab,var(--ink)_4%,transparent)]"
                  style={{ ...style, gridTemplateColumns: template }}
                >
                  {renderDetail && (
                    <div role="cell" className={cn("sticky start-0 z-10 grid place-items-center", solid)}>
                      <button type="button" aria-expanded={open} aria-label="Details" onClick={() => flip(setOpened, l.id)} className="grid size-8 place-items-center rounded-sm text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus">
                        <ChevronRightIcon className={cn("rtl:-scale-x-100 size-4 transition-transform duration-[var(--dur-micro)]", open && "rotate-90 rtl:-rotate-90")} />
                      </button>
                    </div>
                  )}
                  {shown.map((c, k) => (
                    <div
                      key={c.key}
                      role="cell"
                      aria-colindex={k + 1 + (renderDetail ? 1 : 0)}
                      className={cn("flex min-w-0 items-center px-3", c.align === "right" && "justify-end tabular-nums", pinClass(k))}
                      style={place(k)}
                    >
                      <span className="min-w-0 truncate">{c.cell ? c.cell(l.row) : String(l.row[c.key] ?? "")}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="text-sm tabular-nums text-muted">{rows.length.toLocaleString()} rows</p>
      <p role="status" className="sr-only">{said}</p>
    </div>
  );
}
