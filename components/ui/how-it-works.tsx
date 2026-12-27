import * as React from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

export interface HowItWorksStep {
  title: React.ReactNode;
  description: React.ReactNode;
  /** A small picture of the step, such as a mini card. Leave it out for text only. */
  visual?: React.ReactNode;
}

export interface HowItWorksProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Three or four steps read best. */
  steps: HowItWorksStep[];
  className?: string;
}

/** A page section that explains a product in numbered steps, each with a title, a line of text and an optional small visual. */
export function HowItWorks({ title = "How it works", description, steps, className }: HowItWorksProps) {
  return (
    <section className={cn("@container grid w-full gap-8 text-ink", className)}>
      {(title || description) && (
        <div className="grid max-w-2xl gap-3">
          {title && <h2 className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
          {description && <p className="text-muted">{description}</p>}
        </div>
      )}
      <Reveal as="ol" className={cn("grid gap-3 @2xl:grid-cols-2", steps.length === 3 ? "@4xl:grid-cols-3" : "@5xl:grid-cols-4")}>
        {steps.map((s, i) => (
          <li key={i} className="vx-glass grid content-start gap-4 rounded-panel border border-card-border bg-card p-5 shadow-card">
            {s.visual && <div aria-hidden inert className="grid min-h-28 place-items-center rounded-card bg-paper-2 p-4">{s.visual}</div>}
            <div className="grid gap-1">
              <span aria-hidden className="grid size-7 place-items-center rounded-full bg-accent-wash text-sm font-semibold text-accent-wash-ink tabular-nums">
                {i + 1}
              </span>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="text-sm text-muted">{s.description}</p>
            </div>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
