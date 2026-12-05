"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

const DrawerCtx = React.createContext<(open: boolean) => void>(() => {});

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/** A sheet that rises from the bottom, with a grab handle. Drag it down past a third, or flick it, to close. */
export function Drawer({ open, defaultOpen = false, onOpenChange, children }: DrawerProps) {
  const [own, setOwn] = React.useState(defaultOpen);
  const isOpen = open ?? own;
  const set = React.useCallback((o: boolean) => {
    if (open === undefined) setOwn(o);
    onOpenChange?.(o);
  }, [open, onOpenChange]);
  return (
    <DrawerCtx.Provider value={set}>
      <Sheet open={isOpen} onOpenChange={set}>{children}</Sheet>
    </DrawerCtx.Provider>
  );
}

export const DrawerTrigger = SheetTrigger;
export const DrawerClose = SheetClose;
export const DrawerHeader = SheetHeader;
export const DrawerFooter = SheetFooter;
export const DrawerTitle = SheetTitle;
export const DrawerDescription = SheetDescription;

export function DrawerContent({ className, children, style, ...props }: React.ComponentProps<typeof SheetContent>) {
  const setOpen = React.useContext(DrawerCtx);
  const [dy, setDy] = React.useState(0);
  const drag = React.useRef<{ y: number; t: number; h: number } | null>(null);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const panel = e.currentTarget.parentElement;
    drag.current = { y: e.clientY, t: performance.now(), h: panel?.offsetHeight ?? 400 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag.current) setDy(Math.max(0, e.clientY - drag.current.y));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dist = Math.max(0, e.clientY - d.y);
    const speed = dist / Math.max(1, performance.now() - d.t); // px per ms
    if (dist > d.h / 3 || speed > 0.6) setOpen(false);
    setDy(0);
  };

  return (
    <SheetContent
      side="bottom"
      className={cn("mx-auto max-w-2xl pt-3", className)}
      style={{
        ...(dy ? { transform: `translateY(${dy}px)`, transition: "none" } : { transition: "transform var(--dur-short) var(--ease-out)" }),
        ...style,
      }}
      {...props}
    >
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="-mx-6 -mt-3 flex cursor-grab touch-none justify-center py-3 active:cursor-grabbing"
      >
        <span aria-hidden className="h-1.5 w-10 rounded-full bg-rule-2" />
      </div>
      {children}
    </SheetContent>
  );
}
