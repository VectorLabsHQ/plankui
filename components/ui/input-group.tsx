import * as React from "react";
import { cn } from "@/lib/cn";

export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Draw the whole group as wrong. Also set aria-invalid on the input. */
  invalid?: boolean;
}

/**
 * One field made of several parts: text, a select, an input and a button in a single border.
 * The parts give up their own border and shadow, and the group shows the focus ring.
 */
export function InputGroup({ invalid, className, ...props }: InputGroupProps) {
  return (
    <div
      role="group"
      className={cn(
        "vx-glass flex h-9 w-full items-stretch overflow-hidden rounded-input border border-field-border bg-field text-sm text-ink shadow-field",
        "transition-[border-color,box-shadow] duration-[var(--dur-micro)] has-[:is(input,select):focus-visible]:field-focus",
        "[&>*+*]:border-l [&>*+*]:border-field-border [&>:has(input)]:min-w-0 [&>:has(input)]:flex-1",
        "[&_:is(input,select)]:h-full [&_:is(input,select)]:rounded-none [&_:is(input,select)]:border-y-0 [&_:is(input,select)]:border-r-0 [&_:is(input,select)]:bg-transparent [&_:is(input,select)]:shadow-none",
        "[&_:not(:first-child)>:is(input,select)]:border-l-0 [&>:is(input,select):first-child]:border-l-0 [&_:is(input,select):focus-visible]:shadow-none",
        "[&>button]:h-full [&>button]:rounded-none [&>button]:border-y-0 [&>button]:border-r-0 [&>button]:shadow-none [&>button:focus-visible]:-outline-offset-2",
        invalid && "border-danger",
        className,
      )}
      {...props}
    />
  );
}

/** A fixed piece of text or an icon at either end, such as https:// or kg. */
export function InputGroupText({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("flex shrink-0 items-center gap-2 bg-paper-2 px-3 text-muted [&_svg]:size-4", className)} {...props} />;
}
