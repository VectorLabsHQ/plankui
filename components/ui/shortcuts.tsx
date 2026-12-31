"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./dialog";
import { Kbd } from "./kbd";

export interface Shortcut {
  /** "Mod+K", or one key after another: "G I". Mod is Command on a Mac and Control elsewhere. */
  keys: string;
  /** What it does, for the list. Leave it out to keep the shortcut off the list. */
  label?: string;
  group?: string;
  /** Also while someone is typing in a field. On for keys held with Mod, off for plain letters. */
  inFields?: boolean;
  disabled?: boolean;
}
type Entry = Shortcut & { id: string; run: (e: KeyboardEvent) => void };

const mac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const signs = (k: string, m: boolean) => ({ Mod: m ? "⌘" : "Ctrl", Ctrl: m ? "⌃" : "Ctrl", Alt: m ? "⌥" : "Alt", Shift: m ? "⇧" : "Shift", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Enter: "↵", Escape: "Esc" })[k] ?? k;

/** The keys of one press as "Mod+Shift+K", or null for a modifier on its own. */
export function pressed(e: Pick<KeyboardEvent, "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">, m = mac()) {
  if (["Meta", "Control", "Shift", "Alt", "Dead", "Process"].includes(e.key)) return null;
  const held = e.metaKey || e.ctrlKey || e.altKey;
  // With Alt held a Mac types ˚ for K, so letters are read from the key itself.
  const key = e.code === "Space" ? "Space" : e.altKey && /^Key|^Digit/.test(e.code) ? e.code.replace(/^Key|^Digit/, "") : e.key.length === 1 ? e.key.toUpperCase() : e.key;
  // Shift is already part of a sign such as "?", so it counts only for letters, long names and held keys.
  const shift = e.shiftKey && (held || key.length > 1 || /[A-Z]/.test(key));
  return [(m ? e.metaKey : e.ctrlKey) && "Mod", (m ? e.ctrlKey : e.metaKey) && "Ctrl", e.altKey && "Alt", shift && "Shift", key].filter(Boolean).join("+");
}

const typing = (e: KeyboardEvent) => {
  const t = e.composedPath()[0];
  return t instanceof HTMLElement && (t.isContentEditable || (t.matches("input, textarea, select") && !t.matches("[type=checkbox], [type=radio], [type=button], [type=submit], [type=range]")));
};

const Ctx = React.createContext<{ add: (e: Entry) => () => void; list: Entry[] } | null>(null);

/** Listens once for the whole app. The newest shortcut wins when two use the same keys, so a dialog can borrow a page's. */
export function ShortcutProvider({ children, wait = 1000 }: { children: React.ReactNode; /** How long people have for the next key of "G I", in milliseconds. */ wait?: number }) {
  const [list, setList] = React.useState<Entry[]>([]);
  const now = React.useRef(list);
  React.useEffect(() => { now.current = list; }, [list]);
  const add = React.useCallback((e: Entry) => { setList((l) => [...l, e]); return () => setList((l) => l.filter((x) => x !== e)); }, []);
  React.useEffect(() => {
    let before: string[] = [];
    let last = 0;
    const down = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      const key = pressed(e);
      if (!key) return;
      const field = typing(e);
      const usable = now.current.filter((x) => !x.disabled && (!field || (x.inFields ?? x.keys.includes("Mod+")))).reverse();
      const at = Date.now();
      before = [...(at - last < wait ? before : []), key];
      last = at;
      // "G I" first, then "I" alone, so a longer one is never cut short.
      while (before.length) {
        const said = before.join(" ");
        const hit = usable.find((x) => x.keys === said);
        if (hit) { before = []; if (e.repeat) return; e.preventDefault(); return hit.run(e); }
        if (usable.some((x) => x.keys.startsWith(`${said} `))) return;
        before = before.slice(1);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [wait]);
  const value = React.useMemo(() => ({ add, list }), [add, list]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Runs something on a key for as long as this component is on the page. */
export function useShortcut(shortcut: string | Shortcut, run: (e: KeyboardEvent) => void) {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useShortcut needs a <ShortcutProvider> around it.");
  const { keys, label, group, inFields, disabled }: Shortcut = typeof shortcut === "string" ? { keys: shortcut } : shortcut;
  const latest = React.useRef(run);
  React.useEffect(() => { latest.current = run; });
  const id = React.useId();
  const { add } = ctx;
  React.useEffect(() => add({ id, keys, label, group, inFields, disabled, run: (e) => latest.current(e) }), [add, id, keys, label, group, inFields, disabled]);
}

/** The keys of a shortcut as small key caps, with the signs of the reader's own keyboard. */
export function ShortcutKeys({ keys, className }: { keys: string; className?: string }) {
  const [m, setM] = React.useState(false);
  React.useEffect(() => setM(mac()), []);
  return (
    <span dir="ltr" className={cn("inline-flex items-center gap-1 text-xs text-muted", className)}>
      {keys.split(" ").map((step, i) => <React.Fragment key={i}>{i > 0 && "then"}{step.split("+").map((k) => <Kbd key={k}>{signs(k, m)}</Kbd>)}</React.Fragment>)}
    </span>
  );
}

/** Every shortcut that works on this page now, by group. Opens on "?" unless you choose another key. */
export function ShortcutsDialog({ keys = "?", title = "Keyboard shortcuts" }: { keys?: string; title?: string }) {
  const [open, setOpen] = React.useState(false);
  const list = React.useContext(Ctx)?.list ?? [];
  useShortcut({ keys, label: "Show this list", group: "Help" }, () => setOpen((o) => !o));
  const seen = new Set<string>();
  const shown = [...list].reverse().filter((x) => x.label && !x.disabled && !seen.has(x.keys) && seen.add(x.keys)).reverse();
  const groups = [...new Set(shown.map((x) => x.group ?? "General"))];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>These work on the page you are on.</DialogDescription></DialogHeader>
        <div className="grid max-h-[60vh] gap-6 overflow-y-auto">
          {groups.map((g) => (
            <section key={g} aria-label={g}>
              <h3 className="pb-2 text-sm font-medium text-muted">{g}</h3>
              <dl className="grid gap-2">{shown.filter((x) => (x.group ?? "General") === g).map((x) => <div key={x.id} className="flex items-center justify-between gap-4 text-sm"><dt>{x.label}</dt><dd><ShortcutKeys keys={x.keys} /></dd></div>)}</dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
