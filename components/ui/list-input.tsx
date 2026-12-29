"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export interface ListInputProps<T> {
  /** What the list holds, such as "Links". */
  label: string;
  value: T[];
  onValueChange: (value: T[]) => void;
  /** Makes the row that Add puts at the end. */
  newRow: () => T;
  /** The fields of one row. Call `set` with what changed. Give every field a label that holds the row's number. */
  children: (row: T, set: (change: Partial<T>) => void, index: number) => React.ReactNode;
  /** What one row is called, for the buttons: "link" gives Add link and Remove link 2. */
  noun?: string;
  min?: number;
  max?: number;
  /** Adds buttons that move a row up or down. */
  sortable?: boolean;
  description?: string;
  className?: string;
}

/** Moves one item of a list. Out of range leaves the list as it was. */
export function moveRow<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Rows of the same fields that people add, remove and put in order. */
export function ListInput<T extends object>({ label, value, onValueChange, newRow, children, noun = "row", min = 0, max = Infinity, sortable, description, className }: ListInputProps<T>) {
  const id = React.useId();
  const root = React.useRef<HTMLFieldSetElement>(null);
  const keys = React.useRef<number[]>([]);
  const last = React.useRef(0);
  const [said, setSaid] = React.useState("");
  // Each row keeps its key when others move or go, so what people typed stays with it.
  while (keys.current.length < value.length) keys.current.push(last.current++);
  keys.current.length = value.length;

  const focus = (find: (rows: HTMLElement[]) => HTMLElement | null | undefined) =>
    requestAnimationFrame(() => find([...(root.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])])?.focus());
  const add = () => {
    onValueChange([...value, newRow()]);
    setSaid(`Added ${noun} ${value.length + 1}.`);
    focus((rows) => rows.at(-1)?.querySelector<HTMLElement>("input, select, textarea, button"));
  };
  const remove = (i: number) => {
    keys.current.splice(i, 1);
    onValueChange(value.filter((_, j) => j !== i));
    setSaid(`Removed ${noun} ${i + 1}. ${value.length - 1} left.`);
    focus((rows) => rows[Math.min(i, rows.length - 1)]?.querySelector<HTMLElement>("input, select, textarea") ?? root.current?.querySelector<HTMLElement>("[data-add]"));
  };
  const move = (i: number, to: number) => {
    keys.current = moveRow(keys.current, i, to);
    onValueChange(moveRow(value, i, to));
    setSaid(`Moved ${noun} to place ${to + 1} of ${value.length}.`);
    const way = to < i ? "up" : "down";
    focus((rows) => rows[to]?.querySelector<HTMLElement>(`[data-move=${way}]:not(:disabled)`) ?? rows[to]?.querySelector<HTMLElement>("[data-move]:not(:disabled)"));
  };

  return (
    <fieldset ref={root} aria-describedby={description ? id : undefined} className={cn("grid min-w-0 gap-3", className)}>
      <legend className="mb-1 text-sm font-medium text-ink">{label}</legend>
      {description && <p id={id} className="text-sm text-muted">{description}</p>}
      {value.length > 0 && (
        <ol className="grid gap-4">
          {value.map((row, i) => (
            <li key={keys.current[i]} data-row="" className="flex items-start gap-2">
              <div className="flex min-w-0 flex-1 flex-wrap gap-2 [&>*]:min-w-0 [&>*]:flex-[1_1_10rem]">{children(row, (change) => onValueChange(value.map((r, j) => (j === i ? { ...r, ...change } : r))), i)}</div>
              <div className="flex shrink-0">
                {sortable && (
                  <>
                    <IconButton data-move="up" label={`Move ${noun} ${i + 1} up`} icon={<ArrowUpIcon />} disabled={i === 0} onClick={() => move(i, i - 1)} />
                    <IconButton data-move="down" label={`Move ${noun} ${i + 1} down`} icon={<ArrowDownIcon />} disabled={i === value.length - 1} onClick={() => move(i, i + 1)} />
                  </>
                )}
                <IconButton label={`Remove ${noun} ${i + 1}`} icon={<TrashIcon />} disabled={value.length <= min} onClick={() => remove(i)} />
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button data-add="" variant="secondary" size="sm" disabled={value.length >= max} onClick={add} type="button"><PlusIcon /> Add {noun}</Button>
        {value.length >= max && <span className="text-sm text-muted">{max} at most</span>}
      </div>
      <span role="status" className="sr-only">{said}</span>
    </fieldset>
  );
}
