import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="vx-glass w-full overflow-x-auto rounded-card border border-card-border bg-card">
      <table className={cn("w-full caption-bottom text-start text-sm", className)} {...props} />
    </div>
  );
}
export function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("border-b border-rule bg-paper-2", className)} {...props} />;
}
export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("divide-y divide-rule", className)} {...props} />;
}
export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cn("transition-[background-color] duration-[var(--dur-micro)] hover:bg-paper-2/60 data-[state=selected]:bg-accent-wash/50", className)} {...props} />;
}
export function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th className={cn("h-11 whitespace-nowrap px-3 text-start font-medium text-muted", className)} {...props} />;
}
export function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cn("px-3 py-3 align-middle font-medium text-ink", className)} {...props} />;
}
export function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption className={cn("border-t border-rule px-4 py-3 text-start text-sm text-muted", className)} {...props} />;
}

/** The `aria-sort` value for a sortable column. Put it on the `TableHead`, which is where screen readers read it. */
export const ariaSort = (direction: "asc" | "desc" | false) => (direction ? (direction === "asc" ? "ascending" : "descending") : undefined);

/** A header button that cycles sort direction. Give its `TableHead` `aria-sort={ariaSort(direction)}`. */
export function TableSortButton({
  direction,
  onClick,
  children,
}: {
  direction: "asc" | "desc" | false;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const Icon = direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ChevronsUpDownIcon;
  return (
    <button
      type="button"
      onClick={onClick}
      className="-mx-2 inline-flex items-center gap-1 rounded-sm px-2 py-1 hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
    >
      {children}
      <Icon className={cn("size-3.5", direction ? "text-ink" : "text-muted/70")} />
    </button>
  );
}
