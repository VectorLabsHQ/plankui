"use client";

import * as React from "react";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface PopconfirmProps {
  /** The button that asks first. */
  children: React.ReactElement;
  /** The question, such as "Remove this address?". */
  title: React.ReactNode;
  /** What happens next. */
  description?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** A red button, for things that cannot be undone. */
  destructive?: boolean;
  /** Called on yes. Return a promise and the button waits for it. */
  onConfirm: () => void | Promise<unknown>;
  side?: "top" | "right" | "bottom" | "left";
}

/** A small question beside the button that was pressed, for steps that are easy to press by mistake. */
export function Popconfirm({ children, title, description, confirmText = "Yes", cancelText = "Cancel", destructive, onConfirm, side = "top" }: PopconfirmProps) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const id = React.useId();
  return (
    <Popover open={open} onOpenChange={(o) => !busy && setOpen(o)}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        side={side}
        role="alertdialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-text` : undefined}
        className="grid gap-4"
      >
        <div className="grid gap-1">
          <p id={`${id}-title`} className="text-sm font-semibold">{title}</p>
          {description && <p id={`${id}-text`} className="text-sm text-muted">{description}</p>}
        </div>
        <div className="flex justify-end gap-2">
          <Button autoFocus type="button" size="sm" variant="outline" disabled={busy} onClick={() => setOpen(false)}>{cancelText}</Button>
          <Button
            type="button"
            size="sm"
            variant={destructive ? "danger" : "primary"}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try { await onConfirm(); setOpen(false); } finally { setBusy(false); }
            }}
          >
            {confirmText}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
