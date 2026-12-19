import * as React from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

export interface StatsSectionProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Two to four figures you can stand behind. `note` says how it was measured. */
  stats: { value: React.ReactNode; label: React.ReactNode; note?: React.ReactNode }[];
  className?: string;
}

const cols: Record<number, string> = { 1: "", 2: "@xl:grid-cols-2", 3: "@2xl:grid-cols-3", 4: "@xl:grid-cols-2 @4xl:grid-cols-4" };

/** A page section of large figures, each with what it counts and how it was measured. */
export function StatsSection({ title, description, stats, className }: StatsSectionProps) {
  return (
    <section className={cn("@container grid w-full gap-8 text-ink", className)}>
      {(title || description) && (
        <div className="grid max-w-2xl gap-3">
          {title && <h2 className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
          {description && <p className="text-muted">{description}</p>}
        </div>
      )}
      <Reveal as="dl" className={cn("grid gap-3", cols[Math.min(stats.length, 4)])}>
        {stats.map((s, i) => (
          <div key={i} className="vx-glass flex flex-col gap-1 rounded-panel border border-card-border bg-card p-5 shadow-card">
            <dt className="order-2 text-sm font-medium">{s.label}</dt>
            <dd className="order-1 font-display text-[2.5rem] font-semibold leading-none tracking-tight tabular-nums">{s.value}</dd>
            {s.note && <dd className="order-3 text-[13px] text-muted">{s.note}</dd>}
          </div>
        ))}
      </Reveal>
    </section>
  );
}
