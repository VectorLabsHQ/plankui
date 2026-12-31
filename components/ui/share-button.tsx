"use client";

import * as React from "react";
import { CheckIcon, LinkIcon, MailIcon, ShareIcon } from "@plankui/icons";
import { Button, type ButtonProps } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ShareButtonProps extends Omit<ButtonProps, "asChild" | "onClick" | "title"> {
  /** What is shared. Phones show it above the list of apps. */
  title: string;
  text?: string;
  /** The page people are on, unless you give another address. */
  url?: string;
  /** Called once the link was copied or handed to another app. */
  onShared?: (how: "app" | "copy" | "email") => void;
}

/** Opens the phone's own share sheet, or a small menu with the link where there is none. */
export function ShareButton({ title, text, url, onShared, children, variant = "outline", ...props }: ShareButtonProps) {
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const link = () => new URL(url ?? window.location.href, window.location.href).href;
  // Only touch screens: on a computer the system sheet hides Copy link behind another step.
  const native = () => typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;
  const change = async (next: boolean) => {
    if (!next || !native()) { setState("idle"); setOpen(next); return; }
    try {
      await navigator.share({ title, text, url: link() });
      onShared?.("app");
    } catch (e) {
      // Closing the sheet is not a failure. Anything else falls back to the menu.
      if ((e as Error).name !== "AbortError") setOpen(true);
    }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(link()); setState("copied"); onShared?.("copy"); } catch { setState("failed"); }
  };
  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger asChild><Button type="button" variant={variant} {...props}>{children ?? <><ShareIcon /> Share</>}</Button></PopoverTrigger>
      <PopoverContent aria-label={`Share ${title}`} align="end" className="grid w-64 gap-1 p-2">
        <Button type="button" variant="ghost" className="justify-start" onClick={copy}>{state === "copied" ? <CheckIcon /> : <LinkIcon />}{state === "copied" ? "Link copied" : "Copy link"}</Button>
        <Button asChild variant="ghost" className="justify-start">
          <a href={open ? `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent([text, link()].filter(Boolean).join("\n\n"))}` : undefined} onClick={() => onShared?.("email")}><MailIcon /> Send by email</a>
        </Button>
        <p role="status" className={state === "failed" ? "break-all px-3 py-2 text-xs text-muted" : "sr-only"}>{state === "copied" ? "Link copied" : state === "failed" ? `Copying is blocked here. The link is ${link()}` : ""}</p>
      </PopoverContent>
    </Popover>
  );
}
