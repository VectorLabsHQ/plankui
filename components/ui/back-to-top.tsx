"use client";

import * as React from "react";
import { ArrowUpIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

export interface BackToTopProps {
  /** Pixels to scroll before the button shows. */
  after?: number;
  /** The box that scrolls. The page, when left out. */
  container?: React.RefObject<HTMLElement | null>;
  label?: string;
  className?: string;
}

/** A button in the corner that takes people back to the top of a long page. */
export function BackToTop({ after = 600, container, label = "Back to top", className }: BackToTopProps) {
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const box: HTMLElement | Window = container?.current ?? window;
    const read = () => setShow((box instanceof Window ? box.scrollY : box.scrollTop) > after);
    read();
    box.addEventListener("scroll", read, { passive: true });
    return () => box.removeEventListener("scroll", read);
  }, [after, container]);
  return (
    <IconButton
      label={label}
      icon={<ArrowUpIcon />}
      variant="outline"
      inert={!show}
      onClick={(e) => {
        const box = container?.current;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // The button is about to hide, so focus goes to the top as well.
        e.currentTarget.blur();
        (box ?? window).scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
        const start = box ?? document.querySelector<HTMLElement>("main") ?? document.body;
        if (!start.hasAttribute("tabindex")) start.tabIndex = -1;
        start.focus({ preventScroll: true });
      }}
      className={cn(container ? "absolute" : "fixed", "bottom-4 end-4 z-30 rounded-full shadow-pop outline-offset-2 transition-[opacity,translate] duration-[var(--dur-short)]", show ? "opacity-100" : "translate-y-2 opacity-0", className)}
    />
  );
}
