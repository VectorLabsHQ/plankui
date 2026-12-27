"use client";

import * as React from "react";
import { GripVerticalIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface SortableListProps<T extends { id: string }> {
  items: T[];
  /** Called with the items in their new order when one is dropped. */
  onReorder: (items: T[]) => void;
  /** The content of a row; the drag handle is added for you. */
  children: (item: T) => React.ReactNode;
  /** The name of a row, read out while it moves. */
  itemLabel: (item: T) => string;
  label: string;
  className?: string;
}

/** Rows people put in order by dragging, or with the arrow keys on the handle. Rows of different heights are fine. */
export function SortableList<T extends { id: string }>({ items, onReorder, children, itemLabel, label, className }: SortableListProps<T>) {
  const list = React.useRef<HTMLUListElement>(null);
  const [drag, setDrag] = React.useState<{ id: string; from: number; to: number; y: number; start: number; boxes: { top: number; height: number }[] } | null>(null);
  const [said, setSaid] = React.useState("");
  const help = React.useId();

  const move = (from: number, to: number) => {
    if (from === to) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onReorder(next);
    setSaid(`${itemLabel(items[from])}, position ${to + 1} of ${items.length}`);
  };
  // While dragging, rows between the old and new place slide by the height of the dragged row and its gap.
  const shift = (i: number) => {
    if (!drag) return 0;
    if (i === drag.from) return drag.y;
    const size = drag.boxes[drag.from].height + 8;
    if (i > drag.from && i <= drag.to) return -size;
    if (i < drag.from && i >= drag.to) return size;
    return 0;
  };

  return (
    <>
      <ul ref={list} aria-label={label} className={cn("grid gap-2", className)}>
        {items.map((item, i) => (
          <li
            key={item.id}
            className={cn(
              "flex items-center gap-2 rounded-card border border-card-border bg-card py-2 pl-2 pr-4 text-sm text-ink",
              drag && (drag.id === item.id ? "relative z-10 shadow-pop" : "transition-transform duration-[var(--dur-short)] ease-[var(--spring)]"),
            )}
            style={drag ? { transform: `translateY(${shift(i)}px)` } : undefined}
          >
            <button
              type="button"
              aria-label={`Move ${itemLabel(item)}`}
              aria-describedby={help}
              onPointerDown={(e) => {
                if (e.button !== 0 || !list.current) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                const boxes = [...list.current.children].map((el) => ({ top: (el as HTMLElement).offsetTop, height: (el as HTMLElement).offsetHeight }));
                setDrag({ id: item.id, from: i, to: i, y: 0, start: e.clientY, boxes });
              }}
              onPointerMove={(e) => {
                if (!drag) return;
                const y = e.clientY - drag.start;
                const me = drag.boxes[drag.from];
                const middle = me.top + me.height / 2 + y;
                let to = 0;
                drag.boxes.forEach((b, n) => { if (n !== drag.from && middle > b.top + b.height / 2) to++; });
                setDrag({ ...drag, y, to });
              }}
              onPointerUp={() => { if (drag) { move(drag.from, drag.to); setDrag(null); } }}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => {
                const to = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1;
                if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                e.preventDefault();
                if (to >= 0 && to < items.length) move(i, to);
              }}
              className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus active:cursor-grabbing [&_svg]:size-4"
            >
              <GripVerticalIcon />
            </button>
            <div className="min-w-0 flex-1">{children(item)}</div>
          </li>
        ))}
      </ul>
      <p id={help} hidden>Drag, or press the up and down arrow keys to move.</p>
      <p role="status" className="sr-only">{said}</p>
    </>
  );
}
