import * as React from "react";
import { ChevronDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button, buttonVariants, type ButtonProps } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";

export interface SplitButtonItem {
  label: string;
  /** One line under the label. */
  description?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface SplitButtonProps extends Omit<ButtonProps, "asChild" | "size" | "variant"> {
  items: SplitButtonItem[];
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  /** Name of the arrow button for screen readers. */
  menuLabel?: string;
}

/** The likely action as a button, and its variations in a menu beside it. */
export function SplitButton({ items, variant = "primary", size = "md", menuLabel = "More options", className, disabled, loading, type = "button", ...props }: SplitButtonProps) {
  return (
    <div role="group" className={cn("inline-flex", className)}>
      <Button {...props} type={type} variant={variant} size={size} disabled={disabled} loading={loading} className="rounded-r-none" />
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={menuLabel}
          disabled={disabled || loading}
          className={cn(
            buttonVariants({ variant, size }),
            "group -ml-px rounded-l-none px-2 focus-visible:z-10",
            variant !== "secondary" && "border-l-[color-mix(in_oklab,currentColor_32%,transparent)]",
          )}
        >
          <ChevronDownIcon className="transition-transform duration-[var(--dur-short)] group-data-[state=open]:rotate-180 group-data-[popup-open]:rotate-180" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-w-80">
          {items.map((i) => (
            <DropdownMenuItem key={i.label} destructive={i.destructive} disabled={i.disabled} onSelect={i.onSelect} className={i.description ? "items-start py-2 [&_svg]:translate-y-0.5" : undefined}>
              {i.icon}
              <span className="grid gap-1">{i.label}{i.description && <span className="text-xs font-normal text-muted">{i.description}</span>}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
