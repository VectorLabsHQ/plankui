"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TextScrambleProps {
  text: string;
  /** Total time, in milliseconds. */
  duration?: number;
  /** Plays again when the pointer enters. */
  replayOnHover?: boolean;
  className?: string;
}

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789#%&/";

/** Letters settle into place from left to right, on arrival and whenever the text changes. Screen readers get the real text. */
export function TextScramble({ text, duration = 700, replayOnHover = false, className }: TextScrambleProps) {
  const [shown, setShown] = React.useState(text);
  const frame = React.useRef(0);

  const play = React.useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(text);
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const done = Math.min(1, (now - start) / duration);
      const settled = Math.floor(done * text.length);
      setShown([...text].map((c, i) => (i < settled || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""));
      if (done < 1) frame.current = requestAnimationFrame(tick);
      else setShown(text);
    };
    frame.current = requestAnimationFrame(tick);
  }, [text, duration]);

  React.useEffect(() => { play(); return () => cancelAnimationFrame(frame.current); }, [play]);

  return (
    <span onPointerEnter={replayOnHover ? play : undefined} className={cn("relative inline-block", className)}>
      {/* The real text holds the width, so the line does not shake while letters change. */}
      <span className="opacity-0">{text}</span>
      <span aria-hidden className="absolute inset-0 overflow-hidden whitespace-nowrap">{shown}</span>
    </span>
  );
}
