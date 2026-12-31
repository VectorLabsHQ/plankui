import * as React from "react";
import { cn } from "@/lib/cn";

const sizes = { xs: "text-xs", sm: "text-sm", md: "text-base", lg: "text-lg" };
const tones = { ink: "text-ink", soft: "text-ink-2", muted: "text-muted", danger: "text-danger-wash-ink", success: "text-success-wash-ink" };

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div" | "strong" | "em" | "small" | "time";
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
  strong?: boolean;
  /** Keeps lines at a comfortable length for reading. */
  measure?: boolean;
  /** Digits of one width, for numbers in columns. */
  numbers?: boolean;
}

/** Body text in the theme's sizes and tones. */
export function Text({ as: Tag = "p", size = "md", tone = "ink", strong, measure, numbers, className, ...props }: TextProps) {
  return <Tag className={cn(sizes[size], tones[tone], strong && "font-medium", measure && "max-w-prose text-pretty", numbers && "tabular-nums", className)} {...props} />;
}
