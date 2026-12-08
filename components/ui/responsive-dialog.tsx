"use client";

import * as React from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "./drawer";

/** True while the media query matches. Renders as desktop on the server, then settles on first paint. */
function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => true,
  );
}

const DesktopCtx = React.createContext(true);

export interface ResponsiveDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Media query for the dialog. Below it, the same content opens as a drawer from the bottom. */
  query?: string;
  children?: React.ReactNode;
}

/** A dialog on wide screens and a bottom drawer on phones, from one set of parts. */
export function ResponsiveDialog({ query = "(min-width: 640px)", open, defaultOpen = false, onOpenChange, children }: ResponsiveDialogProps) {
  const desktop = useMediaQuery(query);
  // Own the state here, so an open dialog stays open as a drawer when the window narrows.
  const [own, setOwn] = React.useState(defaultOpen);
  const isOpen = open ?? own;
  const set = (o: boolean) => {
    if (open === undefined) setOwn(o);
    onOpenChange?.(o);
  };
  const Root = desktop ? Dialog : Drawer;
  return (
    <DesktopCtx.Provider value={desktop}>
      <Root open={isOpen} onOpenChange={set}>{children}</Root>
    </DesktopCtx.Provider>
  );
}

function pick<D extends React.ElementType, M extends React.ElementType>(dialog: D, drawer: M, name: string) {
  function Part(props: React.ComponentProps<D>) {
    const Comp = (React.useContext(DesktopCtx) ? dialog : drawer) as React.ElementType;
    return <Comp {...props} />;
  }
  Part.displayName = name;
  return Part;
}

export const ResponsiveDialogTrigger = pick(DialogTrigger, DrawerTrigger, "ResponsiveDialogTrigger");
export const ResponsiveDialogClose = pick(DialogClose, DrawerClose, "ResponsiveDialogClose");
export const ResponsiveDialogContent = pick(DialogContent, DrawerContent, "ResponsiveDialogContent");
export const ResponsiveDialogHeader = pick(DialogHeader, DrawerHeader, "ResponsiveDialogHeader");
export const ResponsiveDialogFooter = pick(DialogFooter, DrawerFooter, "ResponsiveDialogFooter");
export const ResponsiveDialogTitle = pick(DialogTitle, DrawerTitle, "ResponsiveDialogTitle");
export const ResponsiveDialogDescription = pick(DialogDescription, DrawerDescription, "ResponsiveDialogDescription");
