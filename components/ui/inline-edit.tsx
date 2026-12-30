"use client";

import * as React from "react";
import { CheckIcon, PencilIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { Input } from "./input";

export interface InlineEditProps {
  value: string;
  /** Saves the new text. Return a promise to wait for it; throw an Error to show its message and keep editing. */
  onSave: (value: string) => void | Promise<unknown>;
  /** What is being edited, such as "Project name". */
  label: string;
  /** Returns a message when the text cannot be saved. */
  validate?: (value: string) => string | undefined;
  placeholder?: string;
  className?: string;
}

/** Text that turns into a field when pressed. Enter saves, Escape puts the old text back. */
export function InlineEdit({ value, onSave, label, validate, placeholder = "Add text", className }: InlineEditProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string>();
  const [busy, setBusy] = React.useState(false);
  const read = React.useRef<HTMLButtonElement>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const wasEditing = React.useRef(false);
  const errorId = React.useId();
  const editing = draft !== null;

  // Focus follows the swap both ways, so keyboard users are never dropped at the top of the page.
  React.useEffect(() => {
    if (editing) field.current?.select();
    else if (wasEditing.current) read.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const cancel = () => { setDraft(null); setError(undefined); };
  const save = async () => {
    const next = (draft ?? "").trim();
    const problem = validate?.(next);
    if (problem) return setError(problem);
    if (next === value) return cancel();
    setBusy(true);
    try {
      await onSave(next);
      cancel();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "That did not save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <button
        ref={read}
        type="button"
        onClick={() => setDraft(value)}
        className={cn("group inline-flex min-h-9 max-w-full items-center gap-2 rounded-input px-3 text-start text-sm text-ink hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus", className)}
      >
        <span className={cn("min-w-0 truncate", !value && "text-muted")}>{value || placeholder}</span>
        <PencilIcon aria-hidden className="size-4 shrink-0 text-muted opacity-60 group-hover:opacity-100" />
        <span className="sr-only">Edit {label}</span>
      </button>
    );
  }
  return (
    <form noValidate className={cn("grid w-full gap-2", className)} onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="flex items-center gap-1">
        <Input
          ref={field}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          value={draft}
          readOnly={busy}
          onChange={(e) => { setDraft(e.target.value); setError(undefined); }}
          onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); cancel(); } }}
        />
        <IconButton type="submit" label="Save" icon={<CheckIcon />} disabled={busy} />
        <IconButton label="Cancel" icon={<XIcon />} disabled={busy} onClick={cancel} />
      </div>
      {error && <p id={errorId} role="alert" className="text-sm text-danger">{error}</p>}
    </form>
  );
}
