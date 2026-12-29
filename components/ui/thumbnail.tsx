"use client";

import * as React from "react";
import { ImageIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { ProgressCircle } from "./progress-circle";

export interface ThumbnailProps {
  /** Leave empty while there is no picture yet. */
  src?: string;
  /** What the picture shows. Also names the buttons. */
  alt: string;
  size?: "sm" | "md" | "lg";
  /** 0 to 100 while the file uploads. */
  progress?: number;
  /** Why the upload failed. */
  error?: string;
  selected?: boolean;
  onSelect?: () => void;
  onRemove?: () => void;
  className?: string;
}

const sizes = { sm: "size-12", md: "size-20", lg: "size-32" };

/** A small square picture with its states: uploading, failed, missing and chosen. */
export function Thumbnail({ src, alt, size = "md", progress, error, selected, onSelect, onRemove, className }: ThumbnailProps) {
  const [broken, setBroken] = React.useState<string>();
  const busy = progress !== undefined && progress < 100 && !error;
  const has = src && broken !== src;
  const face = (
    <>
      {has ? <img src={src} alt={alt} loading="lazy" onError={() => setBroken(src)} className={cn("size-full object-cover", (busy || error) && "opacity-40")} /> : <span role="img" aria-label={alt} className="grid size-full place-items-center text-muted"><ImageIcon aria-hidden className={size === "sm" ? "size-4" : "size-6"} /></span>}
      {busy && <span className="absolute inset-0 grid place-items-center"><ProgressCircle value={progress} size={size === "sm" ? 24 : 32} thickness={4} label={`Uploading ${alt}`}><span /></ProgressCircle></span>}
    </>
  );
  const frame = cn("relative block size-full overflow-hidden rounded-card border bg-paper-2", error ? "border-danger" : "border-card-border", selected && "outline-2 outline-offset-2 outline-accent");
  return (
    <div className={cn("grid w-min gap-1", className)}>
      <div className={cn("relative", sizes[size])}>
        {onSelect ? <button type="button" aria-pressed={!!selected} onClick={onSelect} className={cn(frame, "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus")}>{face}</button> : <div className={frame}>{face}</div>}
        {onRemove && (
          <button type="button" aria-label={`Remove ${alt}`} onClick={onRemove} className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border border-pop-border bg-pop text-ink shadow-key hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-focus">
            <XIcon aria-hidden className="size-3.5" />
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}
