"use client";

import * as React from "react";
import { MenuIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";
import { Button } from "./button";
import { NavigationMenu, type NavLink } from "./navigation-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "./sheet";

export interface MegaMenuItem {
  label: string;
  /** A plain link. */
  href?: string;
  /** Or a panel of columns, each with a heading and links. */
  columns?: { title: string; links: NavLink[] }[];
  /** A card beside the columns: a launch, a guide, a customer story. */
  featured?: React.ReactNode;
  active?: boolean;
}

export interface MegaMenuProps {
  items: MegaMenuItem[];
  /** Name read out for the navigation landmark. */
  label?: string;
  className?: string;
}

function Links({ links, onPick }: { links: NavLink[]; onPick?: () => void }) {
  return (
    <ul className="grid gap-1">
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} onClick={onPick} className="flex gap-3 rounded-input p-2 hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus">
            {l.icon && <span aria-hidden className="mt-1 shrink-0 text-muted [&_svg]:size-4">{l.icon}</span>}
            <span className="grid min-w-0">
              <span className="text-sm font-medium leading-6 text-ink">{l.label}</span>
              {l.description && <span className="text-sm text-muted">{l.description}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A top bar whose items open wide panels: columns of links and one featured card. On narrow screens it becomes a menu button with the same links in sections. */
export function MegaMenu({ items, label = "Main", className }: MegaMenuProps) {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <div className={cn("@container w-full", className)}>
      <NavigationMenu
        label={label}
        className="hidden @2xl:block"
        items={items.map(({ label, href, active, columns, featured }) => ({
          label, href, active,
          panel: columns && (
            <div className="flex gap-2">
              <div className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-2">
                {columns.map((c) => (
                  <div key={c.title} className="grid min-w-0 content-start gap-1 p-2">
                    <p className="px-2 text-sm text-muted">{c.title}</p>
                    <Links links={c.links} />
                  </div>
                ))}
              </div>
              {featured && <div className="w-64 shrink-0">{featured}</div>}
            </div>
          ),
        }))}
      />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="secondary" className="@2xl:hidden"><MenuIcon /> Menu</Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription className="sr-only">{label} navigation</SheetDescription>
          <nav aria-label={label} className="grid gap-1">
            <Accordion type="single" collapsible>
              {items.map((item) => item.columns ? (
                <AccordionItem key={item.label} value={item.label}>
                  <AccordionTrigger>{item.label}</AccordionTrigger>
                  <AccordionContent>
                    <div className="grid gap-4">
                      {item.columns.map((c) => (
                        <div key={c.title} className="grid gap-1">
                          <p className="px-2 text-sm text-muted">{c.title}</p>
                          <Links links={c.links} onPick={close} />
                        </div>
                      ))}
                      {item.featured}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ) : null)}
            </Accordion>
            {items.filter((i) => !i.columns).map((i) => (
              <a key={i.label} href={i.href} aria-current={i.active ? "page" : undefined} onClick={close} className="flex h-11 items-center rounded-input text-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-focus">{i.label}</a>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
