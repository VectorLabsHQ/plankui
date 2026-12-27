"use client";

import * as React from "react";
import { XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { Kbd } from "./kbd";

export interface ShortcutRecorderProps {
  /** Keys joined with +, such as "Mod+Shift+K". Mod is Command on a Mac and Control elsewhere. Empty for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (shortcut: string) => void;
  /** What the shortcut does, such as "Open search". */
  label: string;
  /** Returns the name of the action already using a shortcut, to refuse it. */
  takenBy?: (shortcut: string) => string | undefined;
  className?: string;
}

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const pretty = (k: string, mac: boolean) => ({ Mod: mac ? "⌘" : "Ctrl", Ctrl: mac ? "⌃" : "Ctrl", Alt: mac ? "⌥" : "Alt", Shift: mac ? "⇧" : "Shift", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Space: "Space" })[k] ?? k;

/** Press it, then press the keys you want. Escape stops recording, and a clash says what already uses the keys. */
export function ShortcutRecorder({ value, defaultValue = "", onValueChange, label, takenBy, className }: ShortcutRecorderProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const [recording, setRecording] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const [mac, setMac] = React.useState(false);
  const id = React.useId();
  React.useEffect(() => setMac(isMac()), []);
  const current = value ?? inner;
  const set = (next: string) => { setInner(next); onValueChange?.(next); setRecording(false); setError(undefined); };

  const record = (e: React.KeyboardEvent) => {
    if (!recording || e.key === "Tab") return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") { setRecording(false); setError(undefined); return; }
    if (["Meta", "Control", "Shift", "Alt"].includes(e.key)) return;
    const mods = [(mac ? e.metaKey : e.ctrlKey) && "Mod", mac && e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift"].filter(Boolean) as string[];
    // Physical key names keep Alt combinations readable: Alt+K, not Alt+˚.
    const key = e.code === "Space" ? "Space" : /^Key|^Digit/.test(e.code) ? e.code.replace(/^Key|^Digit/, "") : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (!mods.some((m) => m !== "Shift") && !/^F\d+$/.test(key)) return setError(`Add ${mac ? "⌘, ⌃ or ⌥" : "Ctrl or Alt"} so typing does not trigger it.`);
    const next = [...mods, key].join("+");
    const owner = takenBy?.(next);
    if (owner) return setError(`Already used by ${owner}.`);
    set(next);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`${label}: ${recording ? "press the new keys" : current ? current.replaceAll("+", " ") : "no shortcut"}`}
          aria-describedby={error ? `${id}-e` : undefined}
          // Safari does not focus a clicked button, and the keys go to the focused one.
          onClick={(e) => { e.currentTarget.focus(); setRecording(true); setError(undefined); }}
          onKeyDown={record}
          onBlur={() => { setRecording(false); setError(undefined); }}
          className={cn(
            "flex h-9 min-w-40 items-center gap-1 rounded-input border bg-field px-3 text-sm shadow-field focus-visible:outline-2 focus-visible:outline-focus",
            recording ? "border-accent" : "border-field-border hover:field-hover",
          )}
        >
          {recording ? <span className="text-muted">Press the keys</span> : current ? current.split("+").map((k) => <Kbd key={k}>{pretty(k, mac)}</Kbd>) : <span className="text-muted">Set a shortcut</span>}
        </button>
        {current && !recording && <IconButton label={`Remove the shortcut for ${label}`} icon={<XIcon />} onClick={() => set("")} />}
      </div>
      <p id={`${id}-e`} role="alert" className={cn("text-sm text-danger", !error && "sr-only")}>{error}</p>
    </div>
  );
}
