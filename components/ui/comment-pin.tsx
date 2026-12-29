"use client";

import * as React from "react";
import { CheckIcon, MessageCircleIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { CommentThread, type Comment } from "./comment-thread";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface CommentPin {
  id: string;
  /** Where the pin points, as a share of the width and height, from 0 to 1. */
  x: number;
  y: number;
  comments: Comment[];
  resolved?: boolean;
}

export interface CommentPinsProps {
  /** The picture, page or canvas people comment on. */
  children: React.ReactNode;
  pins: CommentPin[];
  me: { name: string; avatar?: string };
  /** A new pin was placed and its first comment written. */
  onAdd?: (at: { x: number; y: number }, text: string) => void | Promise<void>;
  onReply?: (id: string, text: string) => void | Promise<void>;
  onResolve?: (id: string) => void;
  className?: string;
}

const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const clamp = (n: number) => Math.min(1, Math.max(0, n));
// A speech bubble: the sharp corner is the point it marks.
const bubble = "absolute grid size-8 -translate-y-full place-items-center rounded-full rounded-bl-none border-2 border-paper text-xs font-semibold shadow-pop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** Comments pinned to a spot on a picture. Turn on commenting, then click, or move the marker with the arrow keys and press Enter. */
export function CommentPins({ children, pins, me, onAdd, onReply, onResolve, className }: CommentPinsProps) {
  const [placing, setPlacing] = React.useState(false);
  const [aim, setAim] = React.useState({ x: 0.5, y: 0.5 });
  const [draft, setDraft] = React.useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = React.useState<string | null>(null);
  const layer = React.useRef<HTMLButtonElement>(null);
  const live = pins.filter((p) => !p.resolved);
  const at = (p: { x: number; y: number }) => ({ left: `${p.x * 100}%`, top: `${p.y * 100}%` });
  const point = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  };
  const drop = (p: typeof aim) => { setPlacing(false); setDraft(p); };

  React.useEffect(() => { if (placing) layer.current?.focus(); }, [placing]);

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted">{placing ? "Click a spot, or use the arrow keys and Enter." : live.length ? `${live.length} open ${live.length === 1 ? "comment" : "comments"}` : "No open comments"}</p>
        {onAdd && <Button type="button" size="sm" variant="secondary" aria-pressed={placing} onClick={() => { setDraft(null); setPlacing((v) => !v); }}><MessageCircleIcon /> {placing ? "Cancel" : "Add comment"}</Button>}
      </div>
      <div className="relative">
        {children}
        {live.map((p) => (
          <Popover key={p.id} open={open === p.id} onOpenChange={(o) => setOpen(o ? p.id : null)}>
            <PopoverTrigger
              type="button"
              aria-label={`${p.comments[0]?.author ?? "Empty"}, ${p.comments.length} ${p.comments.length === 1 ? "comment" : "comments"}`}
              style={at(p)}
              className={cn(bubble, "bg-accent text-accent-ink hover:brightness-110", open === p.id && "z-10")}
            >
              {p.comments[0] ? initials(p.comments[0].author) : ""}
              {p.comments.length > 1 && <span aria-hidden className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-xs leading-none tabular-nums text-paper">{p.comments.length}</span>}
            </PopoverTrigger>
            <PopoverContent align="start" className="grid max-h-96 w-80 max-w-[calc(100vw-2rem)] gap-4 overflow-y-auto">
              {onResolve && (
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Comment</p>
                  <Button type="button" size="sm" variant="ghost" onClick={() => { setOpen(null); onResolve(p.id); }}><CheckIcon /> Resolve</Button>
                </div>
              )}
              <CommentThread comments={p.comments} me={me} onPost={(t) => onReply?.(p.id, t)} />
            </PopoverContent>
          </Popover>
        ))}
        {placing && (
          <button
            ref={layer}
            type="button"
            aria-label="Place a comment"
            onMouseMove={(e) => setAim(point(e))}
            // Enter and Space also fire click, with no pointer behind it (detail 0): those use the marker's spot.
            onClick={(e) => drop(e.detail === 0 ? aim : point(e))}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 0.1 : 0.02;
              const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
              if (by) { e.preventDefault(); setAim((a) => ({ x: clamp(a.x + by[0]), y: clamp(a.y + by[1]) })); }
              if (e.key === "Escape") setPlacing(false);
            }}
            className="absolute inset-0 cursor-crosshair rounded-card outline-2 outline-offset-2 outline-accent"
          >
            <span aria-hidden style={at(aim)} className={cn(bubble, "pointer-events-none bg-ink text-paper [&_svg]:size-4")}><MessageCircleIcon /></span>
          </button>
        )}
        {draft && (
          <Popover open onOpenChange={(o) => { if (!o) setDraft(null); }}>
            <PopoverTrigger type="button" aria-label="New comment" style={at(draft)} className={cn(bubble, "z-10 bg-ink text-paper")}>{initials(me.name)}</PopoverTrigger>
            <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)]">
              <CommentThread comments={[]} me={me} onPost={async (t) => { await onAdd?.(draft, t); setDraft(null); }} />
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  );
}
