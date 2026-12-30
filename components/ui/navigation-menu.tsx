"use client";

import * as React from "react";
import { ChevronDownIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface NavLink {
  label: string;
  href: string;
  description?: string;
  icon?: React.ReactNode;
}
export interface NavItem {
  label: string;
  /** A plain link. */
  href?: string;
  /** Or a panel of links that opens under the item. */
  links?: NavLink[];
  /** Or your own content for that panel, as wide as the menu itself. */
  panel?: React.ReactNode;
  /** Marks the item for the current page. */
  active?: boolean;
}

export interface NavigationMenuProps extends React.HTMLAttributes<HTMLElement> {
  items: NavItem[];
  /** Name read out for the navigation landmark. */
  label?: string;
}

/**
 * A site's top bar of links, where an item can open a panel of links with descriptions.
 * Panels open on click, or after a short hover with a mouse; Esc or clicking away closes them and focus goes back.
 */
export function NavigationMenu({ items, label = "Main", className, ...props }: NavigationMenuProps) {
  const [open, setOpen] = React.useState<number | null>(null);
  const root = React.useRef<HTMLElement>(null);
  const timer = React.useRef<number | undefined>(undefined);
  const id = React.useId();

  React.useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      (root.current?.querySelector(`[data-nav-trigger="${open}"]`) as HTMLElement | null)?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const hover = (i: number | null) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(i), i === null ? 200 : 80);
  };

  const itemClass = "inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-input px-3 text-sm font-medium text-ink-2 hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus data-[active]:text-ink";

  return (
    <nav
      ref={root}
      aria-label={label}
      className={cn("relative", className)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(null); }}
      {...props}
    >
      <ul className="flex items-center gap-1">
        {items.map((item, i) => (
          <li key={item.label} onPointerEnter={item.links || item.panel ? hover(i) : hover(null)} onPointerLeave={hover(null)}>
            {item.links || item.panel ? (
              <>
                <button
                  type="button"
                  data-nav-trigger={i}
                  data-active={item.active || undefined}
                  aria-expanded={open === i}
                  aria-controls={`${id}-${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  className={itemClass}
                >
                  {item.label}
                  <ChevronDownIcon aria-hidden className={cn("size-3.5 text-muted transition-transform duration-[var(--dur-short)]", open === i && "rotate-180")} />
                </button>
                <div
                  id={`${id}-${i}`}
                  hidden={open !== i}
                  className={cn("vx-glass absolute start-0 top-full z-[300] mt-2 rounded-panel border border-pop-border bg-pop p-2 shadow-pop", item.panel ? "w-full" : "w-[min(30rem,calc(100vw-2rem))]")}
                >
                  {item.panel ?? <ul className="grid gap-1 sm:grid-cols-2">
                    {item.links!.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} className="flex gap-3 rounded-input p-3 hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus">
                          {l.icon && <span className="mt-1 shrink-0 text-muted [&_svg]:size-4">{l.icon}</span>}
                          <span className="grid gap-1">
                            <span className="text-sm font-medium text-ink">{l.label}</span>
                            {l.description && <span className="text-sm text-muted">{l.description}</span>}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>}
                </div>
              </>
            ) : (
              <a href={item.href} aria-current={item.active ? "page" : undefined} data-active={item.active || undefined} className={itemClass}>
                {item.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
