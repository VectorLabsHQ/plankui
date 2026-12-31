import * as React from "react";
import { cn } from "@/lib/cn";

export interface ConditionalFieldsProps {
  /** Show the fields. */
  when: boolean;
  /** Names the group for screen readers, such as "Company details". */
  label?: string;
  /** Forget what was typed when the fields hide. They are never sent while hidden, either way. */
  reset?: boolean;
  /** A line at the side that ties the fields to the answer above. */
  line?: boolean;
  children: React.ReactNode;
  className?: string;
}

/** Fields that appear once an earlier answer calls for them. Hidden ones are switched off, so a form does not send or check them. */
export function ConditionalFields({ when, label, reset, line = true, children, className }: ConditionalFieldsProps) {
  // React keeps a disabled fieldset's inputs, so an answer comes back when people change their mind.
  if (!when && reset) return null;
  return (
    <fieldset disabled={!when} hidden={!when} aria-label={label} className={cn("min-w-0", when && "vx-fade-up grid gap-4", line && "border-s-2 border-rule-2 ps-4", className)}>
      {children}
    </fieldset>
  );
}
