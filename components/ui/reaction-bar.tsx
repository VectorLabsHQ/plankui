"use client";

import * as React from "react";
import { SmileIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface Reaction {
  emoji: string;
  /** What the emoji means, read out by screen readers. */
  label: string;
  /** Reactions from other people. */
  count: number;
  /** Whether this person has reacted. */
  mine?: boolean;
}

export interface ReactionBarProps {
  reactions: Reaction[];
  /** Emoji offered behind the add button. */
  choices?: { emoji: string; label: string }[];
  /** Called when a reaction is added or taken back. */
  onReact?: (emoji: string, on: boolean) => void;
  className?: string;
}

const DEFAULT_CHOICES = [
  { emoji: "👍", label: "Thumbs up" }, { emoji: "❤️", label: "Heart" }, { emoji: "🎉", label: "Party" }, // taste-skill-ignore: emoji are what people react with
  { emoji: "👀", label: "Looking" }, { emoji: "🚀", label: "Rocket" }, { emoji: "😄", label: "Smile" }, // taste-skill-ignore: emoji are what people react with
];

/** Emoji reactions under a message or post: tap one to add yours, tap again to take it back. */
export function ReactionBar({ reactions, choices = DEFAULT_CHOICES, onReact, className }: ReactionBarProps) {
  const [items, setItems] = React.useState(reactions);
  const [open, setOpen] = React.useState(false);

  const toggle = (emoji: string, label: string) => {
    const on = !items.find((r) => r.emoji === emoji)?.mine;
    setItems((all) => (all.some((r) => r.emoji === emoji) ? all.map((r) => (r.emoji === emoji ? { ...r, mine: on } : r)) : [...all, { emoji, label, count: 0, mine: true }]));
    onReact?.(emoji, on);
  };

  return (
    <div role="group" aria-label="Reactions" className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.filter((r) => r.count > 0 || r.mine).map((r) => {
        const total = r.count + (r.mine ? 1 : 0);
        return (
          <button
            key={r.emoji}
            type="button"
            aria-pressed={!!r.mine}
            aria-label={`${r.label}, ${total}`}
            onClick={() => toggle(r.emoji, r.label)}
            className={cn(
              "vx-press inline-flex h-8 items-center gap-2 rounded-pill border px-3 text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              r.mine ? "border-accent bg-accent-wash text-accent-wash-ink" : "border-rule bg-paper text-ink-2 hover:bg-paper-2",
            )}
          >
            <span aria-hidden>{r.emoji}</span>
            {/* A new key replays the small pop each time the count changes. */}
            <span key={total} aria-hidden className="vx-fade-up">{total}</span>
          </button>
        );
      })}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" aria-label="Add a reaction" className="vx-press grid size-8 place-items-center rounded-full border border-rule text-muted hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&_svg]:size-4">
            <SmileIcon />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-auto gap-1 p-1">
          {choices.map((c) => (
            <button
              key={c.emoji}
              type="button"
              aria-label={c.label}
              onClick={() => { toggle(c.emoji, c.label); setOpen(false); }}
              className="vx-press grid size-9 place-items-center rounded-input text-lg hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus"
            >
              {c.emoji}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}
