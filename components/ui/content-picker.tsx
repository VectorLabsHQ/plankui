"use client";

import * as React from "react";
import { ChevronDownIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { fieldBase } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ContentPickerProps {
  /** Names the field and its panel. */
  label: string;
  /** What is chosen now, drawn in the field. Leave empty when nothing is. */
  display?: React.ReactNode;
  placeholder?: string;
  /** What opens under the field. Call `close` when the choice is made. */
  children: (close: () => void) => React.ReactNode;
  /** Adds a button that empties the field. */
  onClear?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
  /** Classes for the panel, for example its width. */
  panelClassName?: string;
  className?: string;
}

/** Looks and works like a select, but the panel holds anything: a map, swatches, a grid of seats. */
export function ContentPicker({ label, display, placeholder = "Choose", children, onClear, open, onOpenChange, disabled, invalid, panelClassName, className }: ContentPickerProps) {
  const [own, setOwn] = React.useState(false);
  const shown = open ?? own;
  const set = (next: boolean) => { setOwn(next); onOpenChange?.(next); };
  const trigger = React.useRef<HTMLButtonElement>(null);
  const filled = display !== undefined && display !== null && display !== "";
  return (
    <div className={cn("relative w-full", className)}>
      <Popover open={shown} onOpenChange={set}>
        <PopoverTrigger asChild>
          <button ref={trigger} type="button" disabled={disabled} aria-invalid={invalid || undefined} className={cn(fieldBase, "flex h-9 items-center gap-2 px-3 text-left", filled && onClear && "pr-16")}>
            <span className="sr-only">{label}: </span>
            <span className={cn("flex min-w-0 flex-1 items-center gap-2 truncate", !filled && "text-muted")}>{filled ? display : placeholder}</span>
            <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" aria-label={label} className={panelClassName}>{children(() => set(false))}</PopoverContent>
      </Popover>
      {filled && onClear && !disabled && (
        <button type="button" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => { onClear(); trigger.current?.focus(); }} className="absolute right-9 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-sm text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus">
          <XIcon aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}
