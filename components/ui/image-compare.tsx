"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface ImageCompareProps {
  /** The earlier picture: an img, a chart or any element that fills its box. */
  before: React.ReactNode;
  after: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Where the divider starts, 0 to 100. */
  defaultPosition?: number;
  /** CSS aspect ratio of the frame. */
  ratio?: string;
  className?: string;
}

/** Two versions of a picture under one divider. Drag anywhere, or use the arrow keys. */
export function ImageCompare({ before, after, beforeLabel = "Before", afterLabel = "After", defaultPosition = 50, ratio = "16 / 9", className }: ImageCompareProps) {
  const [at, setAt] = React.useState(defaultPosition);
  const layer = "absolute inset-0 [&>*]:size-full [&>img]:object-cover";
  const tag = "pointer-events-none absolute top-3 rounded-sm bg-graphite px-2 py-1 text-xs font-medium text-graphite-ink transition-opacity duration-[var(--dur-short)]";
  return (
    <div className={cn("relative w-full select-none overflow-hidden rounded-card border border-card-border bg-paper-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus", className)} style={{ aspectRatio: ratio }}>
      <div className={layer}>{after}</div>
      <div className={layer} style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>{before}</div>
      <span className={cn(tag, "left-3", at < 16 && "opacity-0")}>{beforeLabel}</span>
      <span className={cn(tag, "right-3", at > 84 && "opacity-0")}>{afterLabel}</span>
      {/* A native range covers the frame, so touch, mouse and keyboard all work without extra code. */}
      <input
        type="range"
        min={0}
        max={100}
        value={at}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        aria-valuetext={`${at}% ${beforeLabel}`}
        onChange={(e) => setAt(Number(e.target.value))}
        className="absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${at}%` }}>
        <span className="absolute left-1/2 top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-pop [&_svg]:size-4"><ChevronLeftIcon /><ChevronRightIcon /></span>
      </span>
    </div>
  );
}
