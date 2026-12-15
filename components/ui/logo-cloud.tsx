import * as React from "react";
import { cn } from "@/lib/cn";

export interface LogoCloudProps {
  title?: React.ReactNode;
  /** One per company. `logo` is an svg or img that follows the text colour where it can. */
  logos: { name: string; logo: React.ReactNode; href?: string }[];
  className?: string;
}

/** A page section naming who uses the product: one line of text over an even grid of logos. */
export function LogoCloud({ title, logos, className }: LogoCloudProps) {
  return (
    <section className={cn("@container grid w-full gap-6 text-ink", className)}>
      {title && <h2 className="text-center text-sm font-medium text-muted">{title}</h2>}
      <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 @3xl:gap-x-14">
        {logos.map((l) => {
          const mark = <><span aria-hidden className="contents">{l.logo}</span><span className="sr-only">{l.name}</span></>;
          const look = "flex h-8 items-center gap-2 text-ink-2 [&_img]:h-full [&_img]:w-auto [&_svg]:h-full [&_svg]:w-auto";
          return <li key={l.name}>{l.href ? <a href={l.href} className={cn(look, "rounded-sm transition-colors duration-[var(--dur-micro)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus")}>{mark}</a> : <span className={look}>{mark}</span>}</li>;
        })}
      </ul>
    </section>
  );
}
