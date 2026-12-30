"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./alert-dialog";
import { Button } from "./button";
import { Input } from "./input";
import { Field } from "./label";

export interface DeleteAccountProps {
  /** What people type to go on, such as the workspace name. */
  confirmText: string;
  /** What goes, in plain words. */
  loses: string[];
  title?: string;
  description?: React.ReactNode;
  /** Offered before the end, so nobody loses their work. */
  onExport?: () => void;
  /** Return a promise and the button waits for it. Throw to say it failed. */
  onDelete: () => void | Promise<unknown>;
  className?: string;
}

/** The last section of a settings page. Says what goes, offers a copy, and asks people to type a name first. */
export function DeleteAccount({ confirmText, loses, title = "Delete account", description = "This cannot be undone.", onExport, onDelete, className }: DeleteAccountProps) {
  const [open, setOpen] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const ready = typed.trim() === confirmText;
  return (
    <section className={cn("vx-glass flex w-full flex-wrap items-center justify-between gap-4 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="grid gap-1"><h2 className="text-base font-semibold">{title}</h2><p className="text-sm text-muted">{description}</p></div>
      <AlertDialog open={open} onOpenChange={(o) => { if (busy) return; setOpen(o); setTyped(""); setFailed(false); }}>
        <AlertDialogTrigger asChild><Button variant="danger">{title}</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <form
            className="grid gap-6"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!ready || busy) return;
              setBusy(true);
              setFailed(false);
              try { await onDelete(); setOpen(false); } catch { setFailed(true); } finally { setBusy(false); }
            }}
          >
            <AlertDialogHeader><AlertDialogTitle>{title}?</AlertDialogTitle><AlertDialogDescription>These go for good:</AlertDialogDescription></AlertDialogHeader>
            <ul className="grid list-disc gap-1 ps-6 text-sm text-ink-2 marker:text-danger">{loses.map((l) => <li key={l}>{l}</li>)}</ul>
            {onExport && <p className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-inset p-3 text-sm">Keep a copy first? <Button type="button" size="sm" variant="outline" onClick={onExport}>Download my data</Button></p>}
            <Field label={<>Type <b className="font-semibold">{confirmText}</b> to go on</>}><Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></Field>
            {failed && <p role="alert" className="text-sm text-danger-wash-ink">That did not work, and nothing was deleted. Try again in a minute.</p>}
            <AlertDialogFooter><AlertDialogCancel asChild><Button type="button" variant="outline" disabled={busy}>Keep it</Button></AlertDialogCancel><Button type="submit" variant="danger" disabled={!ready} loading={busy}>Delete for good</Button></AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
