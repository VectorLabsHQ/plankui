"use client";

import * as React from "react";
import { RefreshIcon, SendIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Segmented } from "./segmented";

export interface EmailDraftProps {
  to: string;
  subject: string;
  /** The same email in each tone the reader can switch between. */
  versions: { tone: string; body: string }[];
  /** Seconds in which Send can be taken back. */
  undoSeconds?: number;
  /** Called once the undo time has passed. */
  onSend: (email: { to: string; subject: string; body: string }) => void | Promise<unknown>;
  /** Shows a Rewrite button. Return the new text. */
  onRewrite?: (body: string, tone: string) => Promise<string>;
  className?: string;
}

/** An email an assistant wrote: switch its tone, edit it, and send it with a few seconds to change your mind. */
export function EmailDraft({ to, subject, versions, undoSeconds = 5, onSend, onRewrite, className }: EmailDraftProps) {
  const [tone, setTone] = React.useState(versions[0].tone);
  const [bodies, setBodies] = React.useState(() => Object.fromEntries(versions.map((v) => [v.tone, v.body])));
  const [line, setLine] = React.useState(subject);
  const [left, setLeft] = React.useState<number | null>(null);
  const [state, setState] = React.useState<"edit" | "sent" | "failed">("edit");
  const [writing, setWriting] = React.useState(false);
  const id = React.useId();
  const body = bodies[tone];
  const send = React.useRef(onSend);
  React.useEffect(() => { send.current = onSend; });

  React.useEffect(() => {
    if (left === null) return;
    if (left > 0) {
      const t = setTimeout(() => setLeft(left - 1), 1000);
      return () => clearTimeout(t);
    }
    setLeft(null);
    Promise.resolve().then(() => send.current({ to, subject: line, body })).then(() => setState("sent"), () => setState("failed"));
  }, [left, to, line, body]);

  const locked = left !== null || state === "sent" || writing;
  const rewrite = async () => {
    if (!onRewrite) return;
    setWriting(true);
    try {
      const next = await onRewrite(body, tone);
      setBodies((b) => ({ ...b, [tone]: next }));
    } catch {
      // The old text stays, so nothing is lost.
    } finally {
      setWriting(false);
    }
  };
  const row = "flex min-h-11 items-center gap-3 border-b border-rule px-4";
  return (
    <section aria-labelledby={`${id}-t`} className={cn("vx-glass w-full max-w-xl overflow-hidden rounded-panel border border-card-border bg-card text-sm text-ink shadow-card", className)}>
      <h3 id={`${id}-t`} className="sr-only">Email draft to {to}</h3>
      <p className={row}><span className="w-14 shrink-0 text-muted">To</span><span className="truncate">{to}</span></p>
      <div className={row}>
        <label htmlFor={`${id}-s`} className="w-14 shrink-0 text-muted">Subject</label>
        <input id={`${id}-s`} value={line} readOnly={locked} onChange={(e) => setLine(e.target.value)} className="h-11 min-w-0 flex-1 bg-transparent font-medium outline-none focus-visible:underline focus-visible:decoration-focus focus-visible:underline-offset-4" />
      </div>
      <textarea
        aria-label="Message"
        value={body}
        readOnly={locked}
        aria-busy={writing}
        onChange={(e) => setBodies((b) => ({ ...b, [tone]: e.target.value }))}
        className={cn("block min-h-48 w-full resize-none bg-transparent p-4 leading-6 outline-none [field-sizing:content] focus-visible:bg-paper-2/50", writing && "text-muted")}
      />
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-rule p-4">
        {state === "sent" ? (
          <p role="status" className="vx-fade-up font-medium">Sent to {to}</p>
        ) : left !== null ? (
          <><p role="status">Sending in {left} s</p><Button size="sm" variant="secondary" onClick={() => setLeft(null)}>Undo</Button></>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {versions.length > 1 && <Segmented size="sm" aria-label="Tone" value={tone} onValueChange={setTone} options={versions.map((v) => ({ value: v.tone, label: v.tone }))} />}
              {onRewrite && <Button size="sm" variant="ghost" loading={writing} onClick={rewrite}><RefreshIcon />Rewrite</Button>}
            </div>
            <Button size="sm" className="ml-auto" disabled={!line.trim() || !body.trim()} onClick={() => { setState("edit"); setLeft(undoSeconds); }}><SendIcon />Send</Button>
            {state === "failed" && <p role="alert" className="w-full text-danger">The email did not send. Try again.</p>}
          </>
        )}
      </footer>
    </section>
  );
}
