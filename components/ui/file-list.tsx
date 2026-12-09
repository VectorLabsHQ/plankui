"use client";

import * as React from "react";
import { FileIcon, FileTextIcon, FilmIcon, FolderIcon, ImageIcon, MusicIcon, TrashIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface FileRow {
  id: string;
  name: string;
  /** Size in bytes. Leave it out for folders. */
  size?: number;
  /** A line under the name, such as "Edited 2 hours ago". */
  note?: string;
  kind?: "file" | "document" | "image" | "video" | "audio" | "folder";
  /** Makes the name a link. */
  href?: string;
}

export interface FileListProps {
  files: FileRow[];
  /** Shows a remove button on each row. */
  onRemove?: (id: string) => void;
  /** Extra controls at the end of a row, such as a share button. */
  rowActions?: (file: FileRow) => React.ReactNode;
  emptyText?: React.ReactNode;
  className?: string;
}

const icons = { file: FileIcon, document: FileTextIcon, image: ImageIcon, video: FilmIcon, audio: MusicIcon, folder: FolderIcon };

/** Bytes as a short size: 820 B, 4.2 MB, 1.5 GB. */
export function formatBytes(n: number) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${i === 0 || n >= 100 ? Math.round(n) : n.toFixed(1)} ${units[i]}`;
}

/** A list of files with a type icon, size, a note and a remove button. */
export function FileList({ files, onRemove, rowActions, emptyText = "No files yet.", className }: FileListProps) {
  if (files.length === 0) return <p className={cn("rounded-panel border border-dashed border-rule-2 px-4 py-8 text-center text-sm text-muted", className)}>{emptyText}</p>;
  return (
    <ul className={cn("vx-glass grid divide-y divide-rule rounded-panel border border-card-border bg-card text-ink shadow-card", className)}>
      {files.map((f) => {
        const Icon = icons[f.kind ?? "file"];
        const meta = [f.size === undefined ? null : formatBytes(f.size), f.note].filter(Boolean).join(", ");
        return (
          <li key={f.id} className="flex items-center gap-3 px-4 py-3">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-input bg-paper-3 text-ink-2">
              <Icon className="size-[18px]" />
            </span>
            <span className="grid min-w-0 flex-1">
              {f.href ? (
                <a href={f.href} className="truncate text-sm font-medium text-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-focus">{f.name}</a>
              ) : (
                <span className="truncate text-sm font-medium">{f.name}</span>
              )}
              {meta && <span className="truncate text-sm text-muted">{meta}</span>}
            </span>
            {rowActions?.(f)}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(f.id)}
                aria-label={`Remove ${f.name}`}
                className="grid size-8 shrink-0 place-items-center rounded-input text-muted hover:bg-paper-3 hover:text-danger focus-visible:outline-2 focus-visible:outline-focus"
              >
                <TrashIcon className="size-4" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
