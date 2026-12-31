"use client";

import * as React from "react";
import { DownloadIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Checkbox } from "./checkbox";

/** Rows as CSV. Text that a spreadsheet would run as a formula is made harmless. */
export function toCsv<T extends Record<string, unknown>>(rows: T[], columns: { key: string; label: string }[]) {
  const cell = (v: unknown) => {
    let s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v);
    if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.map((c) => cell(c.label)), ...rows.map((r) => columns.map((c) => cell(r[c.key])))].map((r) => r.join(",")).join("\r\n");
}

/** Hands the browser a file to save. The mark at the start tells Excel the text is UTF-8. */
export function downloadText(name: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([type === "text/csv" ? "\ufeff" : "", text], { type: `${type};charset=utf-8` }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ExportChoice { scope: string; format: string; columns: string[] }

export interface ExportDataProps {
  title?: string;
  /** Which rows, such as everything or only what is filtered. */
  scopes: { id: string; label: string; count: number }[];
  columns: { key: string; label: string; /** Off at first. */ off?: boolean }[];
  formats?: { id: string; label: string; hint?: string }[];
  /** Makes the file. A rejected promise shows as an error. */
  onExport: (choice: ExportChoice) => void | Promise<unknown>;
  className?: string;
}

const usual = [{ id: "csv", label: "CSV", hint: "For Excel, Numbers and Sheets" }, { id: "json", label: "JSON", hint: "For developers" }];

/** Which rows, which columns and what kind of file, before a list leaves your app. */
export function ExportData({ title = "Export", scopes, columns, formats = usual, onExport, className }: ExportDataProps) {
  const [scope, setScope] = React.useState(scopes[0]?.id ?? "");
  const [format, setFormat] = React.useState(formats[0]?.id ?? "");
  const [picked, setPicked] = React.useState(() => columns.filter((c) => !c.off).map((c) => c.key));
  const [state, setState] = React.useState<"idle" | "busy" | "done" | "failed">("idle");
  const id = React.useId();
  const all = picked.length === columns.length;
  const count = scopes.find((s) => s.id === scope)?.count ?? 0;
  const card = "relative flex cursor-pointer gap-3 rounded-card border border-field-border bg-field p-3 text-sm hover:field-hover has-[:checked]:border-accent has-[:checked]:bg-accent-wash has-[:checked]:text-accent-wash-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setState("idle"); };
  return (
    <form aria-labelledby={`${id}-t`} className={cn("vx-glass grid w-full max-w-lg gap-6 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)} onSubmit={async (e) => {
      e.preventDefault();
      setState("busy");
      // Columns leave in the order they are listed, not the order they were ticked.
      try { await onExport({ scope, format, columns: columns.filter((c) => picked.includes(c.key)).map((c) => c.key) }); setState("done"); } catch { setState("failed"); }
    }}>
      <h2 id={`${id}-t`} className="text-lg font-semibold tracking-tight">{title}</h2>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Rows</legend>
        {scopes.map((s) => (
          <label key={s.id} className={cn(card, "items-center justify-between")}>
            <input type="radio" name={`${id}-s`} checked={scope === s.id} onChange={() => touch(setScope)(s.id)} className="absolute inset-0 cursor-pointer opacity-0" />
            <span className="font-medium">{s.label}</span><span className="tabular-nums">{s.count.toLocaleString()}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="mb-3 flex w-full items-center justify-between text-sm font-medium">Columns</legend>
        <div className="grid grid-cols-2 gap-3">
          {columns.map((c) => <label key={c.key} className="flex items-center gap-2 text-sm"><Checkbox checked={picked.includes(c.key)} onCheckedChange={(on) => touch(setPicked)(on ? [...picked, c.key] : picked.filter((k) => k !== c.key))} />{c.label}</label>)}
        </div>
        <Button type="button" size="sm" variant="ghost" className="justify-self-start" onClick={() => touch(setPicked)(all ? [] : columns.map((c) => c.key))}>{all ? "Clear all" : "Pick all"}</Button>
      </fieldset>
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium">File</legend>
        {formats.map((f) => (
          <label key={f.id} className={card}>
            <input type="radio" name={`${id}-f`} checked={format === f.id} onChange={() => touch(setFormat)(f.id)} className="absolute inset-0 cursor-pointer opacity-0" />
            <span className="grid"><span className="font-medium">{f.label}</span>{f.hint && <span className="text-xs">{f.hint}</span>}</span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={state === "busy"} disabled={!picked.length || !count}><DownloadIcon /> Export {count.toLocaleString()} {count === 1 ? "row" : "rows"}</Button>
        <p role="status" className={cn("text-sm", state === "failed" ? "text-danger-wash-ink" : "text-muted")}>{state === "done" ? "Your file is ready." : state === "failed" ? "The file could not be made. Try again." : !picked.length ? "Pick at least one column." : ""}</p>
      </div>
    </form>
  );
}
