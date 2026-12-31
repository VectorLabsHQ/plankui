"use client";

import * as React from "react";

const noop = () => {};

/** Whether a media query matches, and again whenever that changes. `server` is the answer while there is no window. */
export function useMediaQuery(query: string, server = false) {
  return React.useSyncExternalStore(
    React.useCallback((changed) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", changed);
      return () => m.removeEventListener("change", changed);
    }, [query]),
    () => window.matchMedia(query).matches,
    () => server,
  );
}

/** Tailwind's own widths, in rem, so they follow the browser's text size as the classes do. */
export const breakpoints = { sm: 40, md: 48, lg: 64, xl: 80, "2xl": 96 } as const;
export type Breakpoint = "base" | keyof typeof breakpoints;

/** The widest Tailwind breakpoint that applies now. Prefer classes for layout; this is for things CSS cannot do. */
export function useBreakpoint(): Breakpoint {
  const sm = useMediaQuery(`(width >= ${breakpoints.sm}rem)`);
  const md = useMediaQuery(`(width >= ${breakpoints.md}rem)`);
  const lg = useMediaQuery(`(width >= ${breakpoints.lg}rem)`);
  const xl = useMediaQuery(`(width >= ${breakpoints.xl}rem)`);
  const xxl = useMediaQuery(`(width >= ${breakpoints["2xl"]}rem)`);
  return xxl ? "2xl" : xl ? "xl" : lg ? "lg" : md ? "md" : sm ? "sm" : "base";
}

/** Copies text. `state` says how it went for a moment, so a button can show it. */
export function useClipboard(resetAfter = 1500) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = React.useCallback(async (text: string) => {
    // There is no clipboard on a page without https, and people can refuse it.
    const ok = await (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => true, () => false);
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), resetAfter);
    return ok;
  }, [resetAfter]);
  return { state, copy };
}

const changed = "plank-storage";

/** State kept in this browser, the same in every open tab. Falls back to memory when storage is blocked or full. */
export function useLocalStorage<T>(key: string, initial: T) {
  const memory = React.useRef<string | null>(null);
  const read = React.useCallback(() => {
    try { return localStorage.getItem(key) ?? memory.current; } catch { return memory.current; }
  }, [key]);
  const raw = React.useSyncExternalStore(
    React.useCallback((tell) => {
      const heard = (e: Event) => { const k = e instanceof StorageEvent ? e.key : (e as CustomEvent<string>).detail; if (k === key || k === null) tell(); };
      window.addEventListener("storage", heard);
      window.addEventListener(changed, heard);
      return () => { window.removeEventListener("storage", heard); window.removeEventListener(changed, heard); };
    }, [key]),
    read,
    () => null,
  );
  const first = React.useRef(initial);
  const parse = React.useCallback((s: string | null): T => {
    if (s === null) return first.current;
    try { return JSON.parse(s) as T; } catch { return first.current; }
  }, []);
  const value = React.useMemo(() => parse(raw), [raw, parse]);
  const set = React.useCallback((next: T | ((now: T) => T)) => {
    const v = typeof next === "function" ? (next as (now: T) => T)(parse(read())) : next;
    memory.current = JSON.stringify(v);
    try { localStorage.setItem(key, memory.current); } catch { /* kept in memory */ }
    window.dispatchEvent(new CustomEvent(changed, { detail: key }));
  }, [key, parse, read]);
  const remove = React.useCallback(() => {
    memory.current = null;
    try { localStorage.removeItem(key); } catch { /* nothing was stored */ }
    window.dispatchEvent(new CustomEvent(changed, { detail: key }));
  }, [key]);
  return [value, set, remove] as const;
}

/** A value that waits until it has stopped changing, such as the words to search for. */
export function useDebounce<T>(value: T, wait = 300) {
  const [late, setLate] = React.useState(value);
  React.useEffect(() => { const t = window.setTimeout(() => setLate(value), wait); return () => window.clearTimeout(t); }, [value, wait]);
  return late;
}

/** Calls you when people press outside an element, or press Escape. Dialogs and menus here already do this. */
export function useClickOutside<E extends HTMLElement>(ref: React.RefObject<E | null>, onOutside: () => void, active = true) {
  const latest = React.useRef(onOutside);
  React.useEffect(() => { latest.current = onOutside; });
  React.useEffect(() => {
    if (!active) return noop;
    const press = (e: PointerEvent) => {
      // composedPath still holds an element that its own click handler has just removed.
      if (ref.current && !e.composedPath().includes(ref.current)) latest.current();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) latest.current(); };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", press); document.removeEventListener("keydown", key); };
  }, [ref, active]);
}
