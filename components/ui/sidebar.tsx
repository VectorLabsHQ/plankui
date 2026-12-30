"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { ChevronsLeftIcon, ChevronsRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Tooltip } from "./tooltip";

const Ctx = React.createContext<{ collapsed: boolean; setCollapsed: (v: boolean) => void }>({ collapsed: false, setCollapsed: () => {} });

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

/** App navigation that collapses to an icon rail. Items show tooltips while collapsed. */
export function Sidebar({ collapsed, defaultCollapsed = false, onCollapsedChange, className, children, ...props }: SidebarProps) {
  const [inner, setInner] = React.useState(defaultCollapsed);
  const c = collapsed ?? inner;
  const set = (v: boolean) => {
    setInner(v);
    onCollapsedChange?.(v);
  };
  return (
    <Ctx.Provider value={{ collapsed: c, setCollapsed: set }}>
      <nav
        data-collapsed={c || undefined}
        className={cn(
          "vx-glass flex flex-col gap-1 rounded-panel border border-card-border bg-card p-2 shadow-card transition-[width] duration-[var(--dur-short)]",
          c ? "w-[60px]" : "w-[240px]",
          className,
        )}
        {...props}
      >
        {children}
      </nav>
    </Ctx.Provider>
  );
}

export function SidebarHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-1 flex items-center gap-2 px-2 py-1", className)} {...props} />;
}

export function SidebarSection({ title, className, children }: { title?: string; className?: string; children: React.ReactNode }) {
  const { collapsed } = React.useContext(Ctx);
  return (
    <div className={cn("grid gap-1", className)}>
      {title && !collapsed && <p className="px-3 pb-1 pt-3 text-xs font-medium text-muted">{title}</p>}
      {title && collapsed && <span aria-hidden className="mx-2 my-2 h-px bg-rule" />}
      {children}
    </div>
  );
}

export interface SidebarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  active?: boolean;
  badge?: React.ReactNode;
  /** Render a link or router link instead of a button. */
  asChild?: boolean;
}

export function SidebarItem({ icon, active, badge, asChild, className, children, ...props }: SidebarItemProps) {
  const { collapsed } = React.useContext(Ctx);
  const Comp = asChild ? Slot.Root : "button";
  const el = (
    <Comp
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-3 rounded-input px-3 text-sm transition-[background-color,color] duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-focus [&_svg]:size-4 [&_svg]:shrink-0",
        collapsed && "justify-center px-0",
        active
          ? "border border-[color:var(--btn-border)] bg-[color:var(--btn-bg)] [background-image:var(--btn-image)] font-medium text-accent-ink shadow-key-accent [&_svg]:[stroke-width:1.8]"
          : "text-ink-2 hover:bg-paper-3 hover:text-ink",
        className,
      )}
      {...props}
    >
      {asChild ? children : (
        <>
          {icon}
          <span className={collapsed ? "sr-only" : "flex-1 truncate text-start"}>{children}</span>
          {!collapsed && badge !== undefined && (
            <span className={cn("min-w-6 rounded-[calc(6px*var(--radius-factor))] px-2 py-1 text-center text-xs font-medium leading-none tabular-nums", active ? "ring-1 ring-inset ring-current/40" : "bg-paper-3 text-muted")}>{badge}</span>
          )}
        </>
      )}
    </Comp>
  );
  return collapsed ? <Tooltip content={children} side="right">{el}</Tooltip> : el;
}

export function SidebarFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-auto grid gap-1 border-t border-rule pt-2", className)} {...props} />;
}

/** A button that collapses and expands the sidebar. */
export function SidebarToggle({ className }: { className?: string }) {
  const { collapsed, setCollapsed } = React.useContext(Ctx);
  return (
    <button
      type="button"
      onClick={() => setCollapsed(!collapsed)}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={!collapsed}
      className={cn("grid size-8 place-items-center rounded-input text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus", className)}
    >
      {collapsed ? <ChevronsRightIcon className="size-4 rtl:rotate-180" /> : <ChevronsLeftIcon className="size-4 rtl:rotate-180" />}
    </button>
  );
}

export function useSidebar() {
  return React.useContext(Ctx);
}
