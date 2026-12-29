import * as React from "react";
import { cn } from "@/lib/cn";

export interface MediaOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The picture, video or map underneath. */
  media: React.ReactNode;
  /** Buttons in the top right corner. */
  actions?: React.ReactNode;
  /** "hover" shows text and buttons on hover and focus. Touch screens always show them. */
  show?: "always" | "hover";
  /** Shade behind the text: none when the media is already dark there. */
  scrim?: "bottom" | "full" | "none";
}

/** Text and buttons over a picture, with a shade that keeps them readable on any photo. */
export function MediaOverlay({ media, actions, show = "always", scrim = "bottom", className, children, ...props }: MediaOverlayProps) {
  const hide = show === "hover" && "[@media(hover:hover)]:opacity-0 group-hover/media:opacity-100 group-focus-within/media:opacity-100";
  const fade = "transition-opacity duration-[var(--dur-micro)]";
  return (
    <div className={cn("group/media relative isolate overflow-hidden rounded-panel bg-graphite text-white", className)} {...props}>
      <div className="[&>:is(img,video)]:block [&>:is(img,video)]:size-full [&>:is(img,video)]:object-cover">{media}</div>
      {scrim !== "none" && <div aria-hidden className={cn("pointer-events-none absolute inset-0", fade, hide, scrim === "full" ? "bg-black/55" : "bg-[linear-gradient(to_top,rgb(0_0_0/0.78),rgb(0_0_0/0.5)_28%,transparent_62%)]")} /* taste-skill-ignore: keeps text readable on a photo */ />}
      {children && <div className={cn("absolute inset-x-0 bottom-0 p-4", fade, hide)}>{children}</div>}
      {actions && (
        <div className={cn("absolute right-3 top-3 flex gap-2 [&_button]:border-0 [&_button]:bg-black/60 [&_button]:text-white [&_button]:shadow-none [&_button:hover]:bg-black/75", fade, hide)}>{actions}</div>
      )}
    </div>
  );
}
