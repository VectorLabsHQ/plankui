"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Checkbox } from "./checkbox";
import { NativeSelect } from "./native-select";
import { Pagination } from "./pagination";
import { SearchField } from "./search-field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSortButton, ariaSort } from "./table";

export interface Column<T> {
  key: keyof T & string;
  header: string;
  /** Render the cell; defaults to the raw value. */
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: "left" | "right";
  className?: string;
}

export interface DataTableFilter<T> {
  key: keyof T & string;
  label: string;
  /** Leave out to use every distinct value in the column. */
  options?: string[];
}

export interface DataTableProps<T extends { id: string | number }> {
  rows: T[];
  columns: Column<T>[];
  /** Columns the search box looks in. */
  searchKeys?: (keyof T & string)[];
  filters?: DataTableFilter<T>[];
  /** Tick boxes and a bar of bulk actions for the selection. */
  selectable?: boolean;
  bulkActions?: (selected: T[], clear: () => void) => React.ReactNode;
  pageSize?: number;
  title?: React.ReactNode;
  className?: string;
}

/** A table with search, column filters, sorting, row selection and pages, all on the client. */
export function DataTable<T extends { id: string | number }>({ rows, columns, searchKeys, filters = [], selectable, bulkActions, pageSize = 8, title, className }: DataTableProps<T>) {
  const [q, setQ] = React.useState("");
  const [picked, setPicked] = React.useState<Record<string, string>>({});
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<Set<T["id"]>>(new Set());

  const keys = searchKeys ?? columns.map((c) => c.key);
  const visible = React.useMemo(() => {
    let out = rows.filter((r) => keys.some((k) => String(r[k] ?? "").toLowerCase().includes(q.toLowerCase())));
    for (const [k, v] of Object.entries(picked)) if (v) out = out.filter((r) => String(r[k as keyof T]) === v);
    if (sort) {
      out = [...out].sort((a, b) => {
        const x = a[sort.key as keyof T], y = b[sort.key as keyof T];
        const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return sort.dir === "asc" ? c : -c;
      });
    }
    return out;
  }, [rows, q, picked, sort, keys]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pageCount);
  const slice = visible.slice((current - 1) * pageSize, current * pageSize);
  const allOnPage = slice.length > 0 && slice.every((r) => selected.has(r.id));
  const someOnPage = slice.some((r) => selected.has(r.id));
  const toggle = (id: T["id"]) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const clear = () => setSelected(new Set());

  return (
    <div className={cn("grid w-full gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {title && <div className="mr-auto">{title}</div>}
        {filters.map((f) => {
          const opts = f.options ?? [...new Set(rows.map((r) => String(r[f.key])))];
          return (
            <NativeSelect key={f.key} size="sm" aria-label={f.label} value={picked[f.key] ?? ""} onChange={(e) => { setPicked((p) => ({ ...p, [f.key]: e.target.value })); setPage(1); }} wrapperClassName="w-auto">
              <option value="">All {f.label.toLowerCase()}</option>
              {opts.map((o) => <option key={o} value={o}>{o}</option>)}
            </NativeSelect>
          );
        })}
        <SearchField size="sm" value={q} onValueChange={(v) => { setQ(v); setPage(1); }} placeholder="Search" aria-label="Search rows" className="w-48" />
      </div>

      {selectable && selected.size > 0 && (
        <div className="vx-fade-up flex flex-wrap items-center gap-3 rounded-input bg-accent-wash px-3 py-2 text-sm text-accent-wash-ink">
          <span className="font-medium">{selected.size} selected</span>
          <div className="flex gap-2">{bulkActions?.(rows.filter((r) => selected.has(r.id)), clear)}</div>
          <button type="button" onClick={clear} className="ml-auto font-medium hover:underline focus-visible:outline-2 focus-visible:outline-focus">Clear</button>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {selectable && (
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Select this page"
                  checked={allOnPage ? true : someOnPage ? "indeterminate" : false}
                  onCheckedChange={() => setSelected((s) => { const n = new Set(s); slice.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id))); return n; })}
                />
              </TableHead>
            )}
            {columns.map((c) => (
              <TableHead key={c.key} className={cn(c.align === "right" && "text-right", c.className)} aria-sort={c.sortable ? ariaSort(sort?.key === c.key ? sort.dir : false) : undefined}>
                {c.sortable ? (
                  <TableSortButton
                    direction={sort?.key === c.key ? sort.dir : false}
                    onClick={() => setSort((s) => (s?.key !== c.key ? { key: c.key, dir: "asc" } : s.dir === "asc" ? { key: c.key, dir: "desc" } : null))}
                  >
                    {c.header}
                  </TableSortButton>
                ) : (
                  c.header
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {slice.length ? (
            slice.map((r) => (
              <TableRow key={r.id} data-state={selected.has(r.id) ? "selected" : undefined}>
                {selectable && (
                  <TableCell>
                    <Checkbox aria-label={`Select row ${r.id}`} checked={selected.has(r.id)} onCheckedChange={() => toggle(r.id)} />
                  </TableCell>
                )}
                {columns.map((c) => (
                  <TableCell key={c.key} className={cn(c.align === "right" && "text-right tabular-nums", c.className)}>
                    {c.cell ? c.cell(r) : String(r[c.key] ?? "")}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length + (selectable ? 1 : 0)} className="py-10 text-center font-normal text-muted">Nothing matches. Try another search or filter.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span className="tabular-nums">
          {visible.length ? `${(current - 1) * pageSize + 1} to ${Math.min(current * pageSize, visible.length)} of ${visible.length}` : "0 rows"}
        </span>
        {pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
      </div>
    </div>
  );
}
