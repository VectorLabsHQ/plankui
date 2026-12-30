"use client";

import * as React from "react";
import { XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export interface BulkAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  destructive?: boolean;
  onClick: () => void;
}

export interface BulkActionBarProps {
  /** How many are picked. The bar hides at 0. */
  count: number;
  /** How many there are in all, to offer picking the rest. */
  total?: number;
  onSelectAll?: () => void;
  onClear: () => void;
  actions: BulkAction[];
  /** One and many of what is picked, such as ["order", "orders"]. */
  noun?: readonly [one: string, many: string];
  className?: string;
}

/** Floats over a list once rows are picked, with what can be done to all of them. Escape lets go of the rows. */
export function BulkActionBar({ count, total, onSelectAll, onClear, actions, noun = ["item", "items"], className }: BulkActionBarProps) {
  const open = count > 0;
  const clear = React.useRef(onClear);
  React.useEffect(() => { clear.current = onClear; });
  React.useEffect(() => {
    if (!open) return;
    // An open menu or dialog takes Escape first.
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) clear.current(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <p role="status" className="sr-only">{open ? `${count} ${noun[count === 1 ? 0 : 1]} picked` : ""}</p>
      {open && (
        <div role="toolbar" aria-label={`With ${count} ${noun[count === 1 ? 0 : 1]}`} className={cn("vx-fade-up vx-glass sticky bottom-4 z-30 mx-auto flex w-fit max-w-full flex-wrap items-center gap-2 rounded-panel border border-pop-border bg-pop p-2 text-sm text-ink shadow-pop", className)}>
          <IconButton label="Let go of all" icon={<XIcon />} size="icon-sm" onClick={onClear} />
          <span className="font-medium tabular-nums">{count} picked</span>
          {onSelectAll && total !== undefined && count < total && <Button size="sm" variant="link" onClick={onSelectAll}>Pick all {total}</Button>}
          <span aria-hidden className="mx-1 h-5 w-px bg-rule" />
          {actions.map((a) => <Button key={a.id} size="sm" variant="ghost" onClick={a.onClick} className={cn(a.destructive && "text-danger-wash-ink")}>{a.icon}{a.label}</Button>)}
        </div>
      )}
    </>
  );
}
