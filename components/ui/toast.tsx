"use client";

import * as React from "react";
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { collapse } from "./reveal";

type Tone = "default" | "success" | "danger";
export interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone?: Tone;
  action?: { label: string; onClick: () => void };
  duration?: number;
  /** Set while it animates out. */
  leaving?: boolean;
}

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function dismissToast(id: number) {
  if (!items.some((t) => t.id === id && !t.leaving)) return;
  items = items.map((t) => (t.id === id ? { ...t, leaving: true } : t));
  emit();
  window.setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 300);
}

/** Show a toast from anywhere: toast("Saved") or toast({ title, description, tone, action }). */
export function toast(input: string | Omit<ToastItem, "id">) {
  const t: ToastItem = typeof input === "string" ? { id: nextId++, title: input } : { id: nextId++, ...input };
  items = [...items, t].slice(-4);
  emit();
  window.setTimeout(() => dismissToast(t.id), t.duration ?? 4000);
  return t.id;
}
toast.success = (title: string, description?: string) => toast({ title, description, tone: "success" });
toast.error = (title: string, description?: string) => toast({ title, description, tone: "danger" });

const icons = { default: InfoIcon, success: CheckCircleIcon, danger: AlertCircleIcon };
const iconTone = { default: "text-accent", success: "text-success", danger: "text-danger" };

/** Mount once near the root of your app. */
export function Toaster({ className }: { className?: string }) {
  const list = React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => items,
    () => items,
  );
  return (
    <ol
      aria-live="polite"
      className={cn("pointer-events-none fixed bottom-4 end-4 z-[500] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2", className)}
    >
      {list.map((t) => <ToastCard key={t.id} toast={t} />)}
    </ol>
  );
}

/** One message. Swipe it towards the near edge to throw it away; pulled the other way, it resists and springs back. */
function ToastCard({ toast: t }: { toast: ToastItem }) {
  const ref = React.useRef<HTMLLIElement>(null);
  const drag = React.useRef<{ from: number; last: { x: number; t: number }[] } | null>(null);
  const Icon = icons[t.tone ?? "default"];
  React.useEffect(() => {
    if (t.leaving) collapse(ref.current, () => {});
  }, [t.leaving]);
  // Distances count towards the edge the toasts sit at: right, or left in a right-to-left page.
  const flip = () => (getComputedStyle(ref.current!).direction === "rtl" ? -1 : 1);
  const move = (x: number, transition: string) => Object.assign(ref.current!.style, { translate: `${x * flip()}px`, transition });

  const onDown = (e: React.PointerEvent<HTMLLIElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = parseFloat(getComputedStyle(e.currentTarget).translate) || 0;
    drag.current = { from: e.clientX - now, last: [{ x: e.clientX, t: e.timeStamp }] };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    d.last = [...d.last.filter((p) => e.timeStamp - p.t < 100), { x: e.clientX, t: e.timeStamp }];
    const x = (e.clientX - d.from) * flip();
    move(x < 0 ? (x * 40) / (40 - x) : x, "none");
  };
  const onUp = (e: React.PointerEvent<HTMLLIElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const w = e.currentTarget.offsetWidth;
    const first = d.last.find((p) => e.timeStamp - p.t < 100);
    const speed = first && e.timeStamp > first.t ? (e.clientX - first.x) / (e.timeStamp - first.t) : 0; // px per ms
    if (e.type !== "pointercancel" && (e.clientX - d.from + speed * 200) * flip() > w / 2) {
      move(w + 40, "translate 250ms var(--ease-out)");
      dismissToast(t.id);
    } else move(0, "translate var(--dur-spring) var(--spring-bounce)");
  };

  return (
    <li
      ref={ref}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className="vx-toast pointer-events-auto flex touch-pan-y select-none items-start gap-3 rounded-card border border-pop-border bg-pop p-4 text-sm text-ink shadow-pop vx-glass"
    >
      <Icon className={cn("mt-1 size-4 shrink-0", iconTone[t.tone ?? "default"])} />
      <div className="grid flex-1 gap-1">
        <p className="font-medium">{t.title}</p>
        {t.description && <p className="text-muted">{t.description}</p>}
      </div>
      {t.action && (
        <button
          type="button"
          onClick={() => {
            t.action!.onClick();
            dismissToast(t.id);
          }}
          className="rounded-sm px-2 py-1 text-sm font-medium text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-focus"
        >
          {t.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => dismissToast(t.id)}
        aria-label="Dismiss"
        className="-m-1 grid size-6 place-items-center rounded-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
      >
        <XIcon className="size-4" />
      </button>
    </li>
  );
}
