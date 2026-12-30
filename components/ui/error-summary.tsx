"use client";

import * as React from "react";
import { AlertCircleIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface ErrorSummaryProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The id of each control with a problem, and what to fix. */
  errors: { id: string; text: React.ReactNode }[];
  title?: React.ReactNode;
}

/** A list of what to fix, at the top of a form. Each line moves to its field. Give it focus after a failed submit. */
export const ErrorSummary = React.forwardRef<HTMLDivElement, ErrorSummaryProps>(({ errors, title, className, ...props }, ref) => {
  const titleId = React.useId();
  if (!errors.length) return null;
  return (
    <div
      ref={ref}
      role="group"
      tabIndex={-1}
      aria-labelledby={titleId}
      className={cn("flex gap-3 rounded-card bg-danger-wash p-4 text-sm text-danger-wash-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", className)}
      {...props}
    >
      <AlertCircleIcon aria-hidden className="size-5 shrink-0" />
      <div className="grid gap-2">
        <p id={titleId} className="font-semibold">{title ?? (errors.length === 1 ? "Fix one thing to continue" : `Fix ${errors.length} things to continue`)}</p>
        <ul className="grid gap-1">
          {errors.map((e) => (
            <li key={e.id}>
              <a
                href={`#${e.id}`}
                onClick={(ev) => {
                  const field = document.getElementById(e.id);
                  if (!field) return;
                  ev.preventDefault();
                  field.focus();
                  field.scrollIntoView({ block: "center" });
                }}
                className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-focus"
              >
                {e.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});
ErrorSummary.displayName = "ErrorSummary";
