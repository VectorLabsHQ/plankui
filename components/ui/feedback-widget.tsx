"use client";

import * as React from "react";
import { FrownIcon, MehIcon, MessageIcon, SmileIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Field } from "./label";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Textarea } from "./textarea";

export type FeedbackMood = "bad" | "fine" | "good";

export interface FeedbackWidgetProps {
  /** Return a promise and the button waits for it. If it fails, the text stays. */
  onSend: (feedback: { mood: FeedbackMood | null; text: string }) => void | Promise<unknown>;
  label?: string;
  question?: string;
  placeholder?: string;
  /** Said after it was sent. */
  thanks?: string;
  className?: string;
}

const moods = [["bad", "Bad", FrownIcon], ["fine", "Fine", MehIcon], ["good", "Good", SmileIcon]] as const;

/** A small button that asks how things are going, wherever people are in your app. */
export function FeedbackWidget({ onSend, label = "Feedback", question = "How is it going?", placeholder = "What works, and what gets in your way?", thanks = "Thank you. We read every one.", className }: FeedbackWidgetProps) {
  const [open, setOpen] = React.useState(false);
  const [mood, setMood] = React.useState<FeedbackMood | null>(null);
  const [text, setText] = React.useState("");
  const [state, setState] = React.useState<"idle" | "busy" | "sent" | "failed">("idle");
  const name = React.useId();
  return (
    <Popover open={open} onOpenChange={(o) => { if (state === "busy") return; setOpen(o); if (o && state === "sent") setState("idle"); }}>
      <PopoverTrigger asChild><Button type="button" variant="outline" className={className}><MessageIcon /> {label}</Button></PopoverTrigger>
      <PopoverContent aria-label={label} align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        {state === "sent" ? <p role="status" tabIndex={-1} ref={(el) => el?.focus()} className="py-6 text-center text-sm font-medium outline-none">{thanks}</p> : (
          <form className="grid gap-4" onSubmit={async (e) => {
            e.preventDefault();
            setState("busy");
            try { await onSend({ mood, text: text.trim() }); setState("sent"); setMood(null); setText(""); } catch { setState("failed"); }
          }}>
            <fieldset className="grid gap-3">
              <legend className="mb-3 text-sm font-medium">{question}</legend>
              <div className="grid grid-cols-3 gap-2">
                {moods.map(([id, word, Icon]) => (
                  <label key={id} className={cn("relative grid cursor-pointer justify-items-center gap-1 rounded-input border border-field-border bg-field py-2 text-xs font-medium text-ink-2 hover:field-hover has-[:checked]:border-accent has-[:checked]:bg-accent-wash has-[:checked]:text-accent-wash-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus")}>
                    <input type="radio" name={name} checked={mood === id} onChange={() => setMood(id)} className="absolute inset-0 cursor-pointer opacity-0" />
                    <Icon aria-hidden className="size-5" />{word}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Tell us more"><Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} /></Field>
            {state === "failed" && <p role="alert" className="text-xs text-danger-wash-ink">It did not go through. Your words are still here, so try again.</p>}
            <Button type="submit" loading={state === "busy"} disabled={!mood && !text.trim()} className="justify-self-end">Send</Button>
          </form>
        )}
      </PopoverContent>
    </Popover>
  );
}
