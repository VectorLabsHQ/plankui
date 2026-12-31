import * as React from "react";
import { cn } from "@/lib/cn";

export interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Shows it when something inside has keyboard focus, for links people should see once they reach them. */
  focusable?: boolean;
}

/** Text only for screen readers, such as the name of an icon or what a number counts. */
export function VisuallyHidden({ focusable, className, ...props }: VisuallyHiddenProps) {
  return <span className={cn(focusable ? "[&:not(:focus-within)]:sr-only" : "sr-only", className)} {...props} />;
}
