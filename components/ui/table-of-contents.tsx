"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TocItem {
  /** The id of the heading on the page. */
  id: string;
  title: string;
  /** 2 for a section, 3 for a part of the section above it. */
  level?: 2 | 3;
}

export interface TableOfContentsProps {
  items: TocItem[];
  title?: string;
  /** The scrolling element, when the page itself does not scroll. */
  root?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/** On-this-page links that follow the reader, with a marker that moves to the section in view. */
export function TableOfContents({ items, title = "On this page", root, className }: TableOfContentsProps) {
  const [active, setActive] = React.useState(items[0]?.id);
  const [mark, setMark] = React.useState<{ top: number; height: number }>();
  const list = React.useRef<HTMLUListElement>(null);
  const id = React.useId();

  React.useEffect(() => {
    const box = root?.current ?? null;
    const target: HTMLElement | Window = box ?? window;
    const read = () => {
      const top = box ? box.getBoundingClientRect().top : 0;
      const [scrolled, full, view] = box ? [box.scrollTop, box.scrollHeight, box.clientHeight] : [window.scrollY, document.documentElement.scrollHeight, window.innerHeight];
      // The last section may be too short to reach the top, so the end of the page always marks it.
      if (scrolled + view >= full - 2 && scrolled > 0) return setActive(items[items.length - 1]?.id);
      const passed = items.filter((i) => { const h = document.getElementById(i.id); return h && h.getBoundingClientRect().top - top < 96; });
      setActive((passed[passed.length - 1] ?? items[0])?.id);
    };
    read();
    target.addEventListener("scroll", read, { passive: true });
    return () => target.removeEventListener("scroll", read);
  }, [items, root]);

  React.useLayoutEffect(() => {
    const link = list.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (link) setMark({ top: link.offsetTop, height: link.offsetHeight });
  }, [active, items]);

  return (
    <nav aria-labelledby={id} className={cn("grid content-start gap-3 text-sm", className)}>
      <p id={id} className="font-medium text-ink">{title}</p>
      <div className="relative">
        <ul ref={list} className="relative grid border-s border-rule">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? "true" : undefined}
                className={cn("block rounded-e-sm py-1 pe-2 leading-6 transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-focus", i.level === 3 ? "ps-8" : "ps-4", active === i.id ? "font-medium text-ink" : "text-muted hover:text-ink")}
              >
                {i.title}
              </a>
            </li>
          ))}
        </ul>
        {mark && <span aria-hidden className="absolute start-0 top-0 w-0.5 rounded-full bg-accent transition-[transform,height] duration-[var(--dur-spring)] ease-[var(--spring)]" style={{ height: mark.height, transform: `translateY(${mark.top}px)` }} />}
      </div>
    </nav>
  );
}
