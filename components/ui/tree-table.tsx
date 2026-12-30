"use client";

import * as React from "react";
import { ChevronRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export interface TreeRow {
  id: string;
  children?: TreeRow[];
}

export interface TreeColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right";
  className?: string;
}

export interface TreeTableProps<T extends TreeRow> {
  rows: T[];
  /** The first column carries the indent and the arrow. */
  columns: TreeColumn<T>[];
  label: string;
  /** Ids of rows open at first. */
  defaultExpanded?: string[];
  className?: string;
}

interface Flat<T> { row: T; level: number; parent?: string; at: number; of: number }
function flatten<T extends TreeRow>(rows: T[], open: Set<string>, level = 1, parent?: string, out: Flat<T>[] = []) {
  rows.forEach((row, i) => {
    out.push({ row, level, parent, at: i + 1, of: rows.length });
    if (row.children?.length && open.has(row.id)) flatten(row.children as T[], open, level + 1, row.id, out);
  });
  return out;
}

/** A table whose rows open into more rows. Up and Down move, Right opens, Left closes or goes to the parent. */
export function TreeTable<T extends TreeRow>({ rows, columns, label, defaultExpanded = [], className }: TreeTableProps<T>) {
  const [open, setOpen] = React.useState(() => new Set(defaultExpanded));
  const [focus, setFocus] = React.useState<string>();
  const body = React.useRef<HTMLTableSectionElement>(null);
  const flat = flatten(rows, open);
  // The row in the Tab order. When it was closed away, the first row takes over.
  const stop = flat.some((f) => f.row.id === focus) ? focus : flat[0]?.row.id;

  const toggle = (id: string, to: boolean) => setOpen((s) => { const n = new Set(s); if (to) n.add(id); else n.delete(id); return n; });
  const go = (id?: string) => {
    if (!id) return;
    setFocus(id);
    [...(body.current?.rows ?? [])].find((r) => r.dataset.id === id)?.focus();
  };

  return (
    <Table role="treegrid" aria-label={label} className={className}>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map((c) => <TableHead key={c.key} className={cn(c.align === "right" && "text-end", c.className)}>{c.header}</TableHead>)}
        </TableRow>
      </TableHeader>
      <TableBody ref={body}>
        {flat.map(({ row, level, parent, at, of }, i) => {
          const branch = !!row.children?.length;
          const isOpen = branch && open.has(row.id);
          return (
            <TableRow
              key={row.id}
              data-id={row.id}
              aria-level={level}
              aria-posinset={at}
              aria-setsize={of}
              aria-expanded={branch ? isOpen : undefined}
              tabIndex={stop === row.id ? 0 : -1}
              onFocus={(e) => { if (e.target === e.currentTarget) setFocus(row.id); }}
              onKeyDown={(e) => {
                const [into, out] = getComputedStyle(e.currentTarget).direction === "rtl" ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
                // Keys pressed inside a cell's own controls belong to them.
                if (e.target !== e.currentTarget) return;
                if (e.key === "ArrowDown") go(flat[i + 1]?.row.id);
                else if (e.key === "ArrowUp") go(flat[i - 1]?.row.id);
                else if (e.key === "Home") go(flat[0].row.id);
                else if (e.key === "End") go(flat[flat.length - 1].row.id);
                else if (e.key === into && branch) { if (isOpen) go(row.children![0].id); else toggle(row.id, true); }
                else if (e.key === out) { if (isOpen) toggle(row.id, false); else go(parent); }
                else if ((e.key === "Enter" || e.key === " ") && branch) toggle(row.id, !isOpen);
                else return;
                e.preventDefault();
              }}
              className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
            >
              {columns.map((c, k) => (
                <TableCell key={c.key} className={cn(k > 0 && "font-normal text-ink-2", c.align === "right" && "text-end tabular-nums", c.className)}>
                  {k === 0 ? (
                    <span className="flex items-center gap-2" style={{ paddingInlineStart: (level - 1) * 24 }}>
                      {branch ? (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-label={isOpen ? "Close row" : "Open row"}
                          onClick={() => { toggle(row.id, !isOpen); setFocus(row.id); }}
                          className="-my-1 grid size-6 shrink-0 place-items-center rounded-sm text-muted hover:bg-paper-3 hover:text-ink"
                        >
                          <ChevronRightIcon className={cn("rtl:-scale-x-100 size-4 transition-transform duration-[var(--dur-micro)]", isOpen && "rotate-90 rtl:-rotate-90")} />
                        </button>
                      ) : <span aria-hidden className="w-6 shrink-0" />}
                      {c.cell(row)}
                    </span>
                  ) : c.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
