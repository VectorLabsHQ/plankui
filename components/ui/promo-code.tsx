"use client";

import * as React from "react";
import { TagIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Field } from "./label";

export interface PromoCodeProps {
  /** Check the code. Return what it gives, such as "10% off", or throw an Error whose message says why not. */
  onApply: (code: string) => string | Promise<string>;
  onRemove?: (code: string) => void;
  /** Codes that are already in use. */
  defaultApplied?: { code: string; gives: string }[];
  /** How many can be used together. */
  max?: number;
  className?: string;
}

/** A field for discount codes that starts as one quiet line, so people without a code are not sent looking. */
export function PromoCode({ onApply, onRemove, defaultApplied = [], max = 1, className }: PromoCodeProps) {
  const [applied, setApplied] = React.useState(defaultApplied);
  const [open, setOpen] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c || busy) return setError(c ? "" : "Enter a code.");
    if (applied.some((a) => a.code === c)) return setError("You are already using this code.");
    setBusy(true);
    try {
      const gives = await onApply(c);
      setApplied([...applied, { code: c, gives }]);
      setCode("");
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "That code did not work.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={cn("grid w-full gap-3", className)}>
      <ul aria-live="polite" className="grid gap-2 empty:hidden">
        {applied.map((a) => (
          <li key={a.code} className="flex items-center gap-3 rounded-card bg-success-wash py-2 ps-3 pe-2 text-sm text-success-wash-ink">
            <TagIcon aria-hidden className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate"><b className="font-semibold">{a.code}</b>, {a.gives}</span>
            <IconButton label={`Take ${a.code} off`} icon={<XIcon />} size="icon-sm" onClick={() => { setApplied(applied.filter((x) => x !== a)); onRemove?.(a.code); }} />
          </li>
        ))}
      </ul>
      {applied.length < max && (open ? (
        <form onSubmit={apply} className="flex items-start gap-2">
          <Field error={error || undefined} className="min-w-0 flex-1"><Input autoFocus aria-label="Promo code" value={code} onChange={(e) => { setCode(e.target.value); setError(""); }} onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); setError(""); } }} autoComplete="off" autoCapitalize="characters" spellCheck={false} className="uppercase placeholder:normal-case" placeholder="Enter a code" /></Field>
          <Button type="submit" variant="secondary" loading={busy}>Use code</Button>
        </form>
      ) : <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => setOpen(true)}><TagIcon /> Add a promo code</Button>)}
    </div>
  );
}
