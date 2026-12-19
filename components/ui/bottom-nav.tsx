import * as React from "react";
import { cn } from "@/lib/cn";

export interface BottomNavItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
  /** A count shown on the icon. Over 99 shows 99+. */
  badge?: number;
}

export interface BottomNavProps extends React.HTMLAttributes<HTMLElement> {
  items: BottomNavItem[];
  /** Index of the current item. */
  active?: number;
  /** Pin to the bottom of the screen. Turn off to place it yourself. */
  fixed?: boolean;
  label?: string;
}

/** The tab bar a phone web app keeps at the bottom: icons with labels, a badge, and room for the home indicator. */
export function BottomNav({ items, active, fixed = true, label = "Main", className, ...props }: BottomNavProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "vx-glass z-[200] border-t border-rule bg-pop/90 pb-[env(safe-area-inset-bottom)]",
        fixed && "fixed inset-x-0 bottom-0",
        className,
      )}
      {...props}
    >
      <ul className="mx-auto flex max-w-lg">
        {items.map((item, i) => {
          const on = i === active;
          const inner = (
            <>
              <span className={cn("relative [&_svg]:size-5", on && "vx-bounce")}>
                {item.icon}
                {!!item.badge && (
                  <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-danger px-1 text-center text-[11px] font-semibold leading-4 text-white">
                    {item.badge > 99 ? "99+" : item.badge}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </span>
              <span className="text-xs font-medium">{item.label}</span>
            </>
          );
          const cls = cn(
            "vx-press flex h-14 w-full flex-col items-center justify-center gap-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
            on ? "text-accent-wash-ink" : "text-muted hover:text-ink",
          );
          return (
            <li key={item.label} className="flex-1">
              {item.href ? (
                <a href={item.href} aria-current={on ? "page" : undefined} onClick={item.onClick} className={cls}>{inner}</a>
              ) : (
                <button type="button" aria-current={on ? "page" : undefined} onClick={item.onClick} className={cls}>{inner}</button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
