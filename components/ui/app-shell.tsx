"use client";

import * as React from "react";
import { MenuIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "./sheet";
import { SkipLink } from "./skip-link";

export interface AppShellProps {
  /** The top bar: a logo, search, an account menu. The phone menu button is added in front of it. */
  header?: React.ReactNode;
  /** The navigation. It sits beside the page on wide screens and behind the menu button on narrow ones. */
  sidebar?: React.ReactNode;
  /** A message above everything, such as a trial ending. */
  banner?: React.ReactNode;
  children: React.ReactNode;
  /** "fill" takes the height of its parent and scrolls only the page; "page" grows and scrolls with the window. */
  height?: "fill" | "page";
  /** Name of the navigation in the phone menu. */
  menuLabel?: string;
  className?: string;
  /** Classes for the page area, such as its padding. */
  contentClassName?: string;
}

/** The frame of an app: top bar, sidebar and page, with a menu on phones and a skip link. Use one per page. */
export function AppShell({ header, sidebar, banner, children, height = "fill", menuLabel = "Menu", className, contentClassName }: AppShellProps) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  // The menu belongs to the narrow layout, so it closes when the frame grows past it (48rem, where the sidebar shows).
  React.useEffect(() => {
    if (!open) return;
    const watch = new ResizeObserver(([e]) => { if (e.contentRect.width >= 768) setOpen(false); });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, [open]);
  const fill = height === "fill";
  return (
    <div ref={root} className={cn("@container w-full bg-paper text-ink", fill ? "h-full min-h-0" : "min-h-svh", className)}>
      <div className={cn("flex flex-col", fill ? "h-full" : "min-h-svh")}>
        <SkipLink href={`#${id}`}>Skip to content</SkipLink>
        {banner}
        {(header || sidebar) && (
          <header className={cn("flex h-14 shrink-0 items-center gap-3 border-b border-rule bg-paper px-4", !header && "@3xl:hidden", !fill && "sticky top-0 z-[200]")}>
            {sidebar && <IconButton label={menuLabel} aria-haspopup="dialog" icon={<MenuIcon />} onClick={() => setOpen(true)} className="-ms-2 @3xl:hidden" />}
            <div className="flex min-w-0 flex-1 items-center gap-3">{header}</div>
          </header>
        )}
        <div className="flex min-h-0 flex-1">
          {sidebar && <div className={cn("hidden shrink-0 border-e border-rule @3xl:block [&>*]:rounded-none [&>*]:border-0 [&>*]:bg-transparent [&>*]:shadow-none", fill ? "overflow-y-auto" : "sticky top-14 h-[calc(100svh-3.5rem)] overflow-y-auto")}>{sidebar}</div>}
          <main id={id} tabIndex={-1} className={cn("min-w-0 flex-1 p-4 outline-none @3xl:p-6", fill && "overflow-y-auto", contentClassName)}>{children}</main>
        </div>
      </div>
      {sidebar && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="w-[min(320px,85%)] gap-2 p-4">
            <SheetTitle className="text-base">{menuLabel}</SheetTitle>
            <SheetDescription className="sr-only">Pages of this app</SheetDescription>
            {/* Going somewhere closes the menu; opening a section inside it does not. */}
            <div className="contents" onClick={(e) => { const hit = (e.target as HTMLElement).closest("a, button"); if (hit && !hit.hasAttribute("aria-expanded") && !hit.hasAttribute("aria-haspopup")) setOpen(false); }}>{sidebar}</div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
