import * as React from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

export interface Feature {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
}

export interface FeatureGridProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  features: Feature[];
  /** Columns on wide containers. */
  columns?: 2 | 3 | 4;
  className?: string;
}

const cols = { 2: "@2xl:grid-cols-2", 3: "@2xl:grid-cols-2 @4xl:grid-cols-3", 4: "@2xl:grid-cols-2 @5xl:grid-cols-4" };

/** A page section that lists what the product does: a heading, then one card per feature. */
export function FeatureGrid({ title, description, features, columns = 3, className }: FeatureGridProps) {
  return (
    <section className={cn("@container grid w-full gap-8 text-ink", className)}>
      {(title || description) && (
        <div className="grid max-w-2xl gap-3">
          {title && <h2 className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
          {description && <p className="text-muted">{description}</p>}
        </div>
      )}
      <Reveal as="ul" className={cn("grid gap-3", cols[columns])}>
        {features.map((f, i) => (
          <li key={i} className="vx-glass grid content-start gap-3 rounded-panel border border-card-border bg-card p-5 shadow-card">
            {f.icon && (
              <span aria-hidden className="grid size-9 place-items-center rounded-input bg-accent-wash text-accent-wash-ink [&_svg]:size-[18px]">
                {f.icon}
              </span>
            )}
            <div className="grid gap-1">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-muted">{f.description}</p>
            </div>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
