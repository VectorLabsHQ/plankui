"use client";

import * as React from "react";
import { LockIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Segmented } from "./segmented";
import { Textarea } from "./textarea";

export interface SupportMessage {
  id: string;
  author: string;
  initials: string;
  avatar?: string;
  /** Whose side they are on. A note is only for your team. */
  from: "customer" | "agent" | "note";
  text: string;
  time: string;
}

export type SupportStatus = "open" | "waiting" | "solved";

export interface SupportThreadProps {
  subject: string;
  /** Such as "#4821". */
  number?: string;
  status: SupportStatus;
  onStatusChange?: (status: SupportStatus) => void;
  /** Oldest first. */
  messages: SupportMessage[];
  /** Return a promise and the button waits for it. If it fails, the text stays. */
  onSend?: (text: string, kind: "reply" | "note") => void | Promise<unknown>;
  /** Notes are for a team's own view. Leave it out where customers read along. */
  notes?: boolean;
  className?: string;
}

const states = { open: ["Open", "accent"], waiting: ["Waiting on customer", "warning"], solved: ["Solved", "success"] } as const;

/** One support request from start to end, with replies people see and notes they do not. */
export function SupportThread({ subject, number, status, onStatusChange, messages, onSend, notes, className }: SupportThreadProps) {
  const [kind, setKind] = React.useState<"reply" | "note">("reply");
  const [text, setText] = React.useState("");
  const [state, setState] = React.useState<"idle" | "busy" | "failed">("idle");
  const id = React.useId();
  const note = !!notes && kind === "note";
  const send = async () => {
    if (!text.trim() || !onSend || state === "busy") return;
    setState("busy");
    try { await onSend(text.trim(), note ? "note" : "reply"); setText(""); setState("idle"); } catch { setState("failed"); }
  };
  return (
    <section aria-labelledby={id} className={cn("vx-glass grid w-full max-w-2xl rounded-panel border border-card-border bg-card text-ink shadow-card", className)}>
      <header className="flex flex-wrap items-center gap-3 border-b border-rule p-4">
        <div className="grid min-w-0 flex-1 basis-56 gap-1">
          <h2 id={id} className="font-semibold [overflow-wrap:anywhere]">{subject}</h2>
          <p className="flex items-center gap-2 text-sm text-muted">{number}<Badge variant={states[status][1]}>{states[status][0]}</Badge></p>
        </div>
        {onStatusChange && <Button size="sm" variant="outline" onClick={() => onStatusChange(status === "solved" ? "open" : "solved")}>{status === "solved" ? "Open again" : "Mark as solved"}</Button>}
      </header>
      <ol aria-label="Messages" className="grid gap-6 p-4">
        {messages.map((m) => (
          <li key={m.id} className="flex gap-3">
            <Avatar src={m.avatar} fallback={m.initials} size="sm" />
            <div className="grid min-w-0 flex-1 gap-2">
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm"><span className="font-medium">{m.author}</span>{m.from === "agent" && <span className="text-xs text-muted">Support</span>}<span className="ms-auto text-xs text-muted">{m.time}</span></p>
              <div className={cn("whitespace-pre-wrap text-sm text-ink-2 [overflow-wrap:anywhere]", m.from === "note" && "rounded-card bg-warning-wash p-3 text-warning-wash-ink")}>
                {m.from === "note" && <span className="mb-1 flex items-center gap-1 text-xs font-semibold"><LockIcon aria-hidden className="size-3.5" />Only your team sees this</span>}
                {m.text}
              </div>
            </div>
          </li>
        ))}
      </ol>
      {onSend && (
        <form className="grid gap-3 border-t border-rule p-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
          {notes && <Segmented aria-label="Kind of message" size="sm" value={kind} onValueChange={(v) => setKind(v as "reply" | "note")} options={[{ value: "reply", label: "Reply" }, { value: "note", label: "Note" }]} className="justify-self-start" />}
          <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send(); } }} aria-label={note ? "Note for your team" : "Your reply"} placeholder={note ? "Only your team sees this" : status === "solved" ? "A reply opens this again" : "Write a reply"} className={cn(note && "bg-warning-wash")} />
          <div className="flex items-center justify-end gap-3">
            {state === "failed" && <p role="alert" className="me-auto text-sm text-danger-wash-ink">It was not sent. Try again.</p>}
            <Button type="submit" loading={state === "busy"} disabled={!text.trim()}>{note ? "Add note" : "Send reply"}</Button>
          </div>
        </form>
      )}
    </section>
  );
}
