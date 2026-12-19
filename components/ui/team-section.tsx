import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Reveal } from "./reveal";

export interface TeamMember {
  name: string;
  role: string;
  /** A photo. Initials show without one. */
  src?: string;
  bio?: React.ReactNode;
  links?: { label: string; href: string; icon: React.ReactNode }[];
}

export interface TeamSectionProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  people: TeamMember[];
  className?: string;
}

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** A page section introducing the people behind a product: photo, role, a line about them and their links. */
export function TeamSection({ title, description, people, className }: TeamSectionProps) {
  return (
    <section className={cn("@container grid w-full gap-8 text-ink", className)}>
      {(title || description) && (
        <div className="grid max-w-2xl gap-3">
          {title && <h2 className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
          {description && <p className="text-muted">{description}</p>}
        </div>
      )}
      <Reveal as="ul" className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
        {people.map((p) => (
          <li key={p.name} className="vx-glass grid content-start gap-3 rounded-panel border border-card-border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <Avatar size="lg" src={p.src} alt="" fallback={initials(p.name)} />
              <div className="grid min-w-0">
                <h3 className="truncate font-semibold">{p.name}</h3>
                <p className="truncate text-sm text-muted">{p.role}</p>
              </div>
            </div>
            {p.bio && <p className="text-sm text-ink-2">{p.bio}</p>}
            {p.links && (
              <ul className="-ml-2 flex gap-1">
                {p.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} aria-label={`${p.name}: ${l.label}`} className="grid size-8 place-items-center rounded-input text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus [&_svg]:size-4">{l.icon}</a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </Reveal>
    </section>
  );
}
