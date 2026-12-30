"use client";

import * as React from "react";
import { CheckIcon, ChevronDownIcon, WarningIcon, WrenchIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

export interface ToolCallProps {
  /** The tool's name, such as "search_orders". */
  name: string;
  status?: "running" | "done" | "error";
  /** One line on what it did, such as "Found 12 orders". */
  summary?: React.ReactNode;
  /** What the agent sent. Objects are shown as JSON. */
  input?: unknown;
  /** What came back, or the error text. */
  output?: unknown;
  /** How long it took, such as "0.8 s". */
  duration?: string;
  defaultOpen?: boolean;
  className?: string;
}

const text = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 2));
const word = { running: "Running", done: "Done", error: "Failed" };

/** One step an agent took with a tool: its name, how it went, and the input and output on request. */
export function ToolCall({ name, status = "done", summary, input, output, duration, defaultOpen = false, className }: ToolCallProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  const parts = [["Input", input], [status === "error" ? "Error" : "Output", output]].filter(([, v]) => v !== undefined) as [string, unknown][];
  const line = (
    <>
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-sm bg-paper-2 text-muted [&_svg]:size-4"><WrenchIcon /></span>
      <span className="grid min-w-0 flex-1 text-start">
        <code className="truncate font-mono text-sm font-medium text-ink">{name}</code>
        {summary && <span className="truncate text-sm text-muted">{summary}</span>}
      </span>
      {duration && <span className="shrink-0 text-xs tabular-nums text-muted">{duration}</span>}
      <span aria-live="polite" className="flex shrink-0 items-center [&_svg]:size-4">
        {status === "running" ? <Spinner label="Running" className="size-4" /> : status === "error" ? <WarningIcon aria-hidden className="text-danger" /> : <CheckIcon aria-hidden className="vx-check text-success" />}
        {status !== "running" && <span className="sr-only">{word[status]}</span>}
      </span>
    </>
  );
  const row = "flex w-full items-center gap-3 rounded-card p-2 pe-3";
  return (
    <div className={cn("vx-glass w-full max-w-md overflow-hidden rounded-card border border-card-border bg-card text-ink shadow-card", className)}>
      {parts.length ? (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={cn(row, "hover:bg-paper-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus")}>
          {line}
          <ChevronDownIcon aria-hidden className={cn("size-4 shrink-0 text-muted transition-transform duration-[var(--dur-spring)] ease-[var(--spring)] motion-reduce:transition-none", open && "rotate-180")} />
        </button>
      ) : (
        <div className={row}>{line}</div>
      )}
      <dl id={id} hidden={!open || !parts.length} className="vx-fade-up grid gap-2 px-3 pb-3 pt-1">
        {parts.map(([label, value]) => (
          <div key={label} className="grid gap-1">
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className={cn("min-w-0 rounded-input px-3 py-2", label === "Error" ? "bg-danger-wash text-danger-wash-ink" : "bg-paper-2 text-ink-2")}>
              <pre dir="ltr" className="max-h-60 overflow-auto whitespace-pre-wrap font-mono text-xs leading-5 [overflow-wrap:anywhere]">{text(value)}</pre>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
