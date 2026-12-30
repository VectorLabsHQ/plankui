"use client";

import * as React from "react";
import { ThumbsDownIcon, ThumbsUpIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Textarea } from "./textarea";

export interface AnswerFeedbackValue {
  vote: "up" | "down";
  /** Ids of the picked reasons. */
  reasons: string[];
  note: string;
}

export interface AnswerFeedbackProps {
  /** Called at once with the vote, and again when someone says more. Null when they take the vote back. */
  onFeedback: (value: AnswerFeedbackValue | null) => void;
  /** Asked after a thumbs down. */
  reasons?: { id: string; label: string }[];
  /** Other buttons in the row, such as copy and try again. */
  children?: React.ReactNode;
  className?: string;
}

const why = [{ id: "wrong", label: "Not true" }, { id: "missed", label: "Missed the question" }, { id: "old", label: "Out of date" }, { id: "long", label: "Too long" }, { id: "unsafe", label: "Harmful" }];

/** Thumbs under an answer. A thumbs down counts straight away, then asks what was wrong. */
export function AnswerFeedback({ onFeedback, reasons = why, children, className }: AnswerFeedbackProps) {
  const [vote, setVote] = React.useState<"up" | "down" | null>(null);
  const [asking, setAsking] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [note, setNote] = React.useState("");
  const [thanks, setThanks] = React.useState(false);
  const down = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  const press = (v: "up" | "down") => {
    const next = vote === v ? null : v;
    setVote(next);
    setAsking(next === "down");
    setThanks(next === "up");
    setPicked([]);
    setNote("");
    onFeedback(next && { vote: next, reasons: [], note: "" });
  };
  const close = () => { setAsking(false); down.current?.focus(); };
  return (
    <div className={cn("grid w-full gap-3 text-ink", className)}>
      <div className="flex items-center gap-1">
        {children}
        <IconButton label="Good answer" aria-pressed={vote === "up"} icon={<ThumbsUpIcon />} size="icon-sm" className={cn(vote === "up" && "bg-success-wash text-success-wash-ink")} onClick={() => press("up")} />
        <IconButton ref={down} label="Bad answer" aria-pressed={vote === "down"} aria-expanded={asking} icon={<ThumbsDownIcon />} size="icon-sm" className={cn(vote === "down" && "bg-danger-wash text-danger-wash-ink")} onClick={() => press("down")} />
        <p role="status" className="ps-2 text-xs text-muted">{thanks ? "Thank you" : ""}</p>
      </div>
      {asking && (
        <form
          aria-labelledby={id}
          className="vx-fade-up grid max-w-md gap-3 rounded-card border border-card-border bg-card p-4 shadow-card"
          onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); close(); } }}
          onSubmit={(e) => { e.preventDefault(); onFeedback({ vote: "down", reasons: picked, note: note.trim() }); setThanks(true); close(); }}
        >
          <p id={id} className="text-sm font-medium">What was wrong with it?</p>
          <div className="flex flex-wrap gap-2">{reasons.map((r) => { const on = picked.includes(r.id); return <Button key={r.id} type="button" size="sm" variant={on ? "primary" : "outline"} aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== r.id) : [...picked, r.id])}>{r.label}</Button>; })}</div>
          <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} aria-label="Tell us more, if you like" placeholder="Tell us more, if you like" />
          <div className="flex justify-end gap-2"><Button type="button" size="sm" variant="ghost" onClick={close}>Not now</Button><Button type="submit" size="sm" disabled={!picked.length && !note.trim()}>Send</Button></div>
        </form>
      )}
    </div>
  );
}
