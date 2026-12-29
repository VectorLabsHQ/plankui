"use client";

import * as React from "react";
import { ArrowDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface ChatThreadProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The messages, oldest first. */
  children?: React.ReactNode;
  /** How many messages there are. Counts what arrived while someone was reading further up. */
  count: number;
  /** The box people write in. It stays at the bottom. */
  composer?: React.ReactNode;
  /** Shown while there are no messages. */
  empty?: React.ReactNode;
  /** Set while a reply is still being written, so screen readers wait for the whole of it. */
  streaming?: boolean;
  /** Name of the message list for screen readers. */
  label?: string;
}

/**
 * The frame around a chat. It follows a reply as it grows, stops the moment someone scrolls up to read,
 * and offers a way back down. Give it a height.
 */
export function ChatThread({ children, count, composer, empty, streaming, label = "Messages", className, ...props }: ChatThreadProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const follow = React.useRef(true);
  const lastTop = React.useRef(0);
  const [away, setAway] = React.useState(false);
  const [seen, setSeen] = React.useState(count);

  const onScroll = () => {
    const el = box.current!;
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    // Moving down keeps following, so a smooth jump to the end is not mistaken for reading.
    follow.current = atEnd || (follow.current && el.scrollTop >= lastTop.current);
    lastTop.current = el.scrollTop;
    setAway(!follow.current);
  };
  React.useEffect(() => { if (!away) setSeen(count); }, [away, count]);

  React.useEffect(() => {
    const el = box.current!;
    const watch = new ResizeObserver(() => { if (follow.current) el.scrollTop = el.scrollHeight; });
    watch.observe(list.current!);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const down = () => {
    const el = box.current!;
    follow.current = true;
    lastTop.current = el.scrollTop;
    setAway(false);
    el.scrollTo({ top: el.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  };
  const fresh = Math.max(0, count - seen);

  return (
    <div {...props} className={cn("flex min-h-0 flex-col", className)}>
      <div className="relative min-h-0 flex-1">
        <div ref={box} onScroll={onScroll} tabIndex={0} role="log" aria-label={label} aria-busy={streaming || undefined} className="h-full overflow-y-auto overscroll-contain rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
          <div ref={list} className={cn("grid gap-6 p-4", count === 0 && "min-h-full place-items-center")}>{count === 0 ? empty : children}</div>
        </div>
        {away && (
          <div className="vx-fade-up pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <Button size="sm" variant="secondary" onClick={down} className="pointer-events-auto rounded-pill shadow-pop">
              <ArrowDownIcon /> {fresh ? `${fresh} new ${fresh === 1 ? "message" : "messages"}` : "Latest"}
            </Button>
          </div>
        )}
      </div>
      {composer && <div className="shrink-0 px-4 pb-4 pt-2">{composer}</div>}
    </div>
  );
}
