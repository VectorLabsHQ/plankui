"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface DiffLine {
  kind: "same" | "added" | "removed";
  text: string;
  /** Line number before and after the change. */
  before?: number;
  after?: number;
}

/** The lines two texts share, and the ones that were removed or added, in reading order. */
export function diffLines(before: string, after: string): DiffLine[] {
  const split = (s: string) => (s === "" ? [] : s.replace(/\n$/, "").split("\n"));
  const a = split(before);
  const b = split(after);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  const x = a.slice(start, a.length - end);
  const y = b.slice(start, b.length - end);
  // shortcut: compares every changed line with every other, fine to a few thousand lines; use a diff package past that.
  const common = Array.from({ length: x.length + 1 }, () => new Uint32Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--) common[i][j] = x[i] === y[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);

  const out: DiffLine[] = [];
  let m = 0;
  let n = 0;
  const same = (t: string) => out.push({ kind: "same", text: t, before: ++m, after: ++n });
  a.slice(0, start).forEach(same);
  for (let i = 0, j = 0; i < x.length || j < y.length; ) {
    if (i < x.length && j < y.length && x[i] === y[j]) { same(x[i]); i++; j++; }
    else if (i < x.length && (j >= y.length || common[i + 1][j] >= common[i][j + 1])) out.push({ kind: "removed", text: x[i++], before: ++m });
    else out.push({ kind: "added", text: y[j++], after: ++n });
  }
  a.slice(a.length - end).forEach(same);
  return out;
}

export interface CodeDiffProps {
  filename: string;
  /** The file's text before and after the change. */
  before: string;
  after: string;
  /** Unchanged lines kept around each change. The rest fold away until asked for. */
  context?: number;
  /** Shows Accept and Reject buttons. */
  onAccept?: () => void;
  onReject?: () => void;
  className?: string;
}

const sign = { same: " ", added: "+", removed: "-" };
const tone = { same: "", added: "bg-success-wash text-success-wash-ink", removed: "bg-danger-wash text-danger-wash-ink" };

/** An edit an agent made to a file: removed and added lines with their numbers, long unchanged stretches folded. */
export function CodeDiff({ filename, before, after, context = 2, onAccept, onReject, className }: CodeDiffProps) {
  const lines = React.useMemo(() => diffLines(before, after), [before, after]);
  const [shown, setShown] = React.useState<ReadonlySet<number>>(new Set());
  React.useEffect(() => setShown(new Set()), [lines]);
  const added = lines.filter((l) => l.kind === "added").length;
  const removed = lines.filter((l) => l.kind === "removed").length;

  // Runs of lines: either drawn, or one fold standing in for lines too far from any change.
  const near = lines.map((_, i) => lines.slice(Math.max(0, i - context), i + context + 1).some((l) => l.kind !== "same"));
  const runs: { at: number; fold: boolean; lines: DiffLine[] }[] = [];
  lines.forEach((l, i) => {
    const last = runs[runs.length - 1];
    if (last && last.fold === !near[i]) last.lines.push(l);
    else runs.push({ at: i, fold: !near[i], lines: [l] });
  });

  const num = "w-9 shrink-0 select-none pe-2 text-end tabular-nums opacity-70";
  return (
    <section aria-label={`Changes to ${filename}`} className={cn("vx-glass w-full min-w-0 overflow-hidden rounded-card border border-card-border bg-card text-ink shadow-card", className)}>
      <header className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 bg-paper-2 py-2 ps-4 pe-2">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-2">{filename}</span>{/* taste-skill-ignore: a file name is literal code */}
        <span className="flex gap-2 text-xs font-medium tabular-nums">
          <span className="text-success">+{added}<span className="sr-only"> lines added</span></span>
          <span className="text-danger">-{removed}<span className="sr-only"> lines removed</span></span>
        </span>
        {(onAccept || onReject) && (
          <span className="flex gap-2">
            {onReject && <Button size="xs" variant="secondary" onClick={onReject}>Reject</Button>}
            {onAccept && <Button size="xs" onClick={onAccept}>Accept</Button>}
          </span>
        )}
      </header>
      <div dir="ltr" tabIndex={0} role="group" aria-label={`${filename}, changed lines`} className="overflow-x-auto py-2 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">{/* taste-skill-ignore: literal code */}
        <div className="grid min-w-max">
          {runs.map((run) =>
            run.fold && !shown.has(run.at) ? (
              <button key={run.at} type="button" onClick={() => setShown(new Set([...shown, run.at]))} className="sticky start-0 my-1 w-full bg-paper-2 px-4 py-2 text-start leading-5 font-sans text-xs text-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
                Show {run.lines.length} unchanged {run.lines.length === 1 ? "line" : "lines"}
              </button>
            ) : (
              run.lines.map((l, i) => (
                <div key={run.at + i} className={cn("flex pe-4", tone[l.kind])}>
                  <span aria-hidden className={num}>{l.before}</span>
                  <span aria-hidden className={num}>{l.after}</span>
                  <span aria-hidden className="w-5 shrink-0 select-none text-center">{sign[l.kind]}</span>
                  {l.kind !== "same" && <span className="sr-only">{l.kind === "added" ? "Added: " : "Removed: "}</span>}
                  <code className="whitespace-pre">{l.text || " "}</code>
                </div>
              ))
            ),
          )}
          {added + removed === 0 && <p className="px-4 font-sans text-muted">No changes.</p>}
        </div>
      </div>
    </section>
  );
}
