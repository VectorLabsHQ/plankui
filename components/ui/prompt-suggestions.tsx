"use client";

import * as React from "react";
import { RefreshIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface PromptSuggestion {
  /** What the button says. */
  label: string;
  /** What is sent, when it is longer than the label. */
  prompt?: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface PromptSuggestionsProps {
  suggestions: PromptSuggestion[];
  onPick: (prompt: string) => void;
  /** Cards for an empty chat, or one quiet row above the field during one. */
  variant?: "cards" | "row";
  /** How many show at once. More of them adds a button for the next few. */
  limit?: number;
  label?: string;
  className?: string;
}

/** Things to ask, for people who do not know where to begin. */
export function PromptSuggestions({ suggestions, onPick, variant = "cards", limit = 4, label = "Things to ask", className }: PromptSuggestionsProps) {
  const [from, setFrom] = React.useState(0);
  const more = suggestions.length > limit;
  const shown = more ? Array.from({ length: limit }, (_, i) => suggestions[(from + i) % suggestions.length]) : suggestions;
  const next = more && <Button size="sm" variant="ghost" onClick={() => setFrom((from + limit) % suggestions.length)}><RefreshIcon /> Other ideas</Button>;
  if (variant === "row") return (
    <div role="group" aria-label={label} className={cn("flex w-full items-center gap-2 overflow-x-auto p-1 [scrollbar-width:none]", className)}>
      {shown.map((s) => <Button key={s.label} size="sm" variant="outline" className="shrink-0 rounded-full" onClick={() => onPick(s.prompt ?? s.label)}>{s.icon}{s.label}</Button>)}
      {next}
    </div>
  );
  return (
    <div role="group" aria-label={label} className={cn("@container grid w-full gap-3", className)}>
      <div className="grid gap-3 @md:grid-cols-2">
        {shown.map((s) => (
          <button key={s.label} type="button" onClick={() => onPick(s.prompt ?? s.label)} className="vx-fade-up flex gap-3 rounded-card border border-card-border bg-card p-4 text-start text-sm text-ink shadow-card transition-colors duration-[var(--dur-micro)] hover:border-rule-2 hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&_svg]:size-4">
            {s.icon && <span aria-hidden className="grid h-5 place-items-center text-accent">{s.icon}</span>}
            <span className="grid content-start gap-1"><span className="font-medium">{s.label}</span>{s.description && <span className="text-muted">{s.description}</span>}</span>
          </button>
        ))}
      </div>
      {next && <div className="justify-self-center">{next}</div>}
    </div>
  );
}
