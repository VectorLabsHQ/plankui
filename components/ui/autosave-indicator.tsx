"use client";

import * as React from "react";
import { AlertCircleIcon, CheckIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Spinner } from "./spinner";

export type AutosaveState = "idle" | "waiting" | "saving" | "saved" | "failed";

export interface UseAutosaveOptions<T> {
  value: T;
  /** Saves the value. A rejected promise shows as failed. */
  onSave: (value: T) => Promise<unknown>;
  /** Milliseconds of quiet before it saves. */
  delay?: number;
}

/** Saves a value once people stop changing it, one save at a time, always ending on the newest. */
export function useAutosave<T>({ value, onSave, delay = 800 }: UseAutosaveOptions<T>) {
  const [state, setState] = React.useState<AutosaveState>("idle");
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);
  const newest = React.useRef(value);
  const done = React.useRef(value);
  const busy = React.useRef(false);
  const save = React.useRef(onSave);
  save.current = onSave;
  newest.current = value;
  const run = React.useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("saving");
    try {
      while (!Object.is(done.current, newest.current)) {
        const v = newest.current;
        await save.current(v);
        done.current = v;
      }
      setSavedAt(new Date());
      setState("saved");
    } catch { setState("failed"); } finally { busy.current = false; }
  }, []);
  React.useEffect(() => {
    if (Object.is(value, done.current)) return;
    if (!busy.current) setState("waiting");
    const t = setTimeout(run, delay);
    return () => clearTimeout(t);
  }, [value, delay, run]);
  const unsaved = state === "waiting" || state === "saving" || state === "failed";
  // Asks before the tab closes with something not saved.
  React.useEffect(() => {
    if (!unsaved) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [unsaved]);
  return { state, savedAt, saveNow: run };
}

export interface AutosaveIndicatorProps {
  state: AutosaveState;
  savedAt?: Date | null;
  /** Adds a Try again button when a save fails. */
  onRetry?: () => void;
  locale?: string;
  className?: string;
}

/** One quiet line that says whether the work is saved. */
export function AutosaveIndicator({ state, savedAt, onRetry, locale, className }: AutosaveIndicatorProps) {
  const text = { idle: "", waiting: "Not saved yet", saving: "Saving", saved: savedAt ? `Saved at ${savedAt.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}` : "Saved", failed: "Could not save" }[state];
  return (
    <div className={cn("flex min-h-8 items-center gap-2 text-sm text-muted", state === "failed" && "text-danger-wash-ink", className)}>
      {state === "saving" && <Spinner className="size-4" />}
      {state === "saved" && <CheckIcon aria-hidden className="size-4 text-success" />}
      {state === "failed" && <AlertCircleIcon aria-hidden className="size-4" />}
      <span aria-hidden>{text}</span>
      {/* Only the end of a save is read out: "Saving" after every pause would never stop. */}
      <span role="status" className="sr-only">{state === "saved" ? "Saved" : state === "failed" ? text : ""}</span>
      {state === "failed" && onRetry && <Button type="button" size="sm" variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
