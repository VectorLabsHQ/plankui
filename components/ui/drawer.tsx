"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

const DrawerCtx = React.createContext<{ open: boolean; set: (open: boolean) => void }>({ open: false, set: () => {} });

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/** A sheet that rises from the bottom, with a grab handle. It follows the finger, stretches when pulled up, and closes when a drag or flick would carry it past halfway. */
export function Drawer({ open, defaultOpen = false, onOpenChange, children }: DrawerProps) {
  const [own, setOwn] = React.useState(defaultOpen);
  const isOpen = open ?? own;
  const set = React.useCallback((o: boolean) => {
    if (open === undefined) setOwn(o);
    onOpenChange?.(o);
  }, [open, onOpenChange]);
  const ctx = React.useMemo(() => ({ open: isOpen, set }), [isOpen, set]);
  return (
    <DrawerCtx.Provider value={ctx}>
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
  const { open, set } = React.useContext(DrawerCtx);
  const [dy, setDy] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const drag = React.useRef<{ from: number; h: number; last: { y: number; t: number }[] } | null>(null);
  React.useEffect(() => {
    if (!open) setTouched(false);
  }, [open]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const panel = e.currentTarget.parentElement!;
    // Start from where the panel is now, so it can be caught while it is still moving.
    const now = new DOMMatrixReadOnly(getComputedStyle(panel).transform).m42;
    drag.current = { from: e.clientY - now, h: panel.offsetHeight, last: [{ y: e.clientY, t: e.timeStamp }] };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDy(now);
    setHeld(true);
    setTouched(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    d.last = [...d.last.filter((p) => e.timeStamp - p.t < 100), { y: e.clientY, t: e.timeStamp }];
    setDy(e.clientY - d.from);
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setHeld(false);
    const first = d.last.find((p) => e.timeStamp - p.t < 100);
    const speed = first && e.timeStamp > first.t ? (e.clientY - first.y) / (e.timeStamp - first.t) : 0; // px per ms
    // Where the drag would come to rest if it kept gliding, as iOS scrolling does.
    if (e.type !== "pointercancel" && e.clientY - d.from + speed * 200 > d.h / 2) set(false);
  };

  // After a release that closes it, the offset stays so the exit carries on from under the finger.
  const offset = held || !open ? dy : 0;
  const stretch = offset < 0 ? (-offset * 120) / (120 - offset) : 0;
  const ease = held ? "none" : "transform var(--dur-spring) var(--spring), padding-bottom var(--dur-spring) var(--spring)";

  return (
    <SheetContent
      side="bottom"
      className={cn("mx-auto max-w-2xl pt-3", className)}
      style={{
        transform: offset > 0 ? `translateY(${offset}px)` : undefined,
        paddingBottom: `calc(1.5rem + ${stretch}px)`,
        transition: ease,
        // Once touched, the entrance is over; without this it would replay on release.
        animation: touched && open ? "none" : undefined,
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
