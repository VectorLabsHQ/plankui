"use client";

import * as React from "react";
import { FileTextIcon, TrashIcon, CloudUploadIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Progress } from "./progress";

export interface UploadItem {
  id: string;
  name: string;
  size: number;
  /** 0 to 100; omit when done. */
  progress?: number;
  error?: string;
}

export interface FileUploadProps {
  items: UploadItem[];
  onFiles: (files: File[]) => void;
  onRemove?: (id: string) => void;
  accept?: string;
  multiple?: boolean;
  /** Shown under the prompt, e.g. "PDF, PNG or JPG up to 10 MB". */
  hint?: string;
  className?: string;
}

const fmt = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(1)} MB`);

/** A drop zone that is also a button, with a list of files and their progress. */
export function FileUpload({ items, onFiles, onRemove, accept, multiple = true, hint, className }: FileUploadProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);
  return (
    <div className={cn("grid gap-3", className)}>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          onFiles([...e.dataTransfer.files]);
        }}
        className={cn(
          "grid place-items-center gap-2 rounded-card border border-dashed px-6 py-8 text-center transition-[background-color,border-color] duration-[var(--dur-micro)]",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          over ? "border-accent bg-accent-wash" : "border-rule-2 bg-paper-2 hover:border-muted",
        )}
      >
        <span className="grid size-11 place-items-center rounded-full bg-paper text-ink-2 shadow-key"><CloudUploadIcon className="size-5" /></span>
        <span className="text-sm text-ink">
          Drag and drop, or <span className="font-medium text-accent">browse</span>
        </span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      {items.length > 0 && (
        <ul className="grid gap-2">
          {items.map((f) => (
            <li key={f.id} className="vx-glass flex items-center gap-3 rounded-card border border-card-border bg-card p-3 shadow-card">
              <span className="grid size-9 shrink-0 place-items-center rounded-input bg-paper text-muted"><FileTextIcon className="size-4" /></span>
              <div className="grid min-w-0 flex-1 gap-1">
                <div className="flex justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{f.name}</span>
                  <span className="shrink-0 text-xs text-muted">{f.error ? <span className="text-danger-wash-ink">{f.error}</span> : f.progress !== undefined && f.progress < 100 ? `${f.progress}%` : fmt(f.size)}</span>
                </div>
                {f.progress !== undefined && f.progress < 100 && !f.error && <Progress value={f.progress} className="h-1.5" aria-label={`Uploading ${f.name}`} />}
              </div>
              {onRemove && (
                <button type="button" onClick={() => onRemove(f.id)} aria-label={`Remove ${f.name}`} className="grid size-8 place-items-center rounded-input text-muted hover:bg-paper-3 hover:text-danger-wash-ink focus-visible:outline-2 focus-visible:outline-focus">
                  <TrashIcon className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
