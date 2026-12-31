"use client";

import * as React from "react";
import { MaximizeIcon, MinimizeIcon } from "@plankui/icons";
import { IconButton, type IconButtonProps } from "./icon-button";

/** Full screen for one element. `can` is false where the browser has none, such as an iPhone. */
export function useFullscreen(target: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = React.useState(false);
  const [can, setCan] = React.useState(false);
  React.useEffect(() => {
    setCan(document.fullscreenEnabled ?? false);
    const read = () => setOn(!!target.current && document.fullscreenElement === target.current);
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, [target]);
  const toggle = React.useCallback(async () => {
    try {
      if (document.fullscreenElement === target.current) await document.exitFullscreen();
      else await target.current?.requestFullscreen();
    } catch { /* The browser said no, so nothing changes. */ }
  }, [target]);
  return { on, can, toggle };
}

export interface FullscreenButtonProps extends Omit<IconButtonProps, "label" | "icon" | "onClick"> {
  /** The element that fills the screen. Give it a background, or it stands on black. */
  target: React.RefObject<HTMLElement | null>;
  enterLabel?: string;
  exitLabel?: string;
}

/** Makes one part of the page fill the screen. It hides itself where the browser cannot do that. */
export function FullscreenButton({ target, enterLabel = "Full screen", exitLabel = "Leave full screen", ...props }: FullscreenButtonProps) {
  const { on, can, toggle } = useFullscreen(target);
  if (!can) return null;
  return <IconButton label={on ? exitLabel : enterLabel} icon={on ? <MinimizeIcon /> : <MaximizeIcon />} {...props} onClick={toggle} />;
}
