import * as React from "react";
import { cn } from "@/lib/cn";

const sizes = {
  sm: "text-base font-semibold tracking-tight",
  md: "text-xl font-semibold tracking-tight",
  lg: "text-2xl font-semibold tracking-tight",
  xl: "text-3xl font-semibold tracking-tight",
  display: "font-display text-4xl font-[var(--display-weight)] tracking-[var(--display-tracking)] sm:text-5xl",
};

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Its place in the page's outline. Pick it by meaning, and the look with `size`. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  size?: keyof typeof sizes;
}

const usual = { 1: "xl", 2: "lg", 3: "md", 4: "sm", 5: "sm", 6: "sm" } as const;

/** A heading whose level and size are set apart, so a small title can still be the page's second level. */
export function Heading({ level = 2, size = usual[level], className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cn("text-balance text-ink [overflow-wrap:anywhere]", sizes[size], className)} {...props} />;
}
