"use client";

import * as React from "react";
import { ImageIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { AspectRatio } from "./aspect-ratio";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Segmented } from "./segmented";

export interface BlogPost {
  id: string;
  title: string;
  href: string;
  excerpt?: string;
  tag?: string;
  /** A cover picture: an <img> or any element. Leave it out for a plain tile. */
  cover?: React.ReactNode;
  author: { name: string; avatar?: string };
  /** As you want it shown, such as "4 Dec 2026". */
  date: string;
  /** Machine-readable date for <time>, such as "2026-12-04". */
  dateTime?: string;
  /** In minutes. */
  readTime?: number;
}

export interface BlogSectionProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  posts: BlogPost[];
  /** Tags for the filter. Leave it out to hide the filter. "All" is added first. */
  tags?: string[];
  /** A link under the posts, such as "All posts". */
  footer?: React.ReactNode;
  className?: string;
}

const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** A page section of blog posts as cards with a tag filter: cover, tag, title, excerpt, author, date and read time. */
export function BlogSection({ title = "From the blog", description, posts, tags, footer, className }: BlogSectionProps) {
  const [tag, setTag] = React.useState("all");
  const shown = tag === "all" ? posts : posts.filter((p) => p.tag === tag);
  return (
    <section className={cn("@container grid w-full gap-8 text-ink", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid max-w-2xl gap-3">
          {title && <h2 className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
          {description && <p className="text-muted">{description}</p>}
        </div>
        {tags && tags.length > 0 && (
          <div className="max-w-full overflow-x-auto">
            <Segmented size="sm" aria-label="Filter by topic" value={tag} onValueChange={setTag} options={[{ value: "all", label: "All" }, ...tags.map((t) => ({ value: t, label: t }))]} />
          </div>
        )}
      </div>
      {shown.length === 0 ? (
        <p className="rounded-input bg-paper-2 px-4 py-6 text-center text-sm text-muted">No posts on this topic yet.</p>
      ) : (
        <ul className="grid gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
          {shown.map((p) => (
            <li key={p.id} className="vx-glass relative grid content-start gap-4 rounded-panel border border-card-border bg-card p-2 shadow-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-focus">
              <AspectRatio ratio={16 / 9} className="rounded-input bg-paper-2">
                {p.cover ?? <span aria-hidden className="grid place-items-center text-muted [&_svg]:size-6"><ImageIcon /></span>}
              </AspectRatio>
              <div className="grid gap-2 px-2 pb-2">
                {p.tag && <Badge variant="accent" className="justify-self-start">{p.tag}</Badge>}
                <h3 className="font-semibold leading-snug">
                  {/* The link covers the whole card, so the card is one click target. */}
                  <a href={p.href} className="outline-none after:absolute after:inset-0 after:rounded-panel hover:underline">{p.title}</a>
                </h3>
                {p.excerpt && <p className="line-clamp-3 text-sm text-muted">{p.excerpt}</p>}
                <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                  <Avatar size="xs" src={p.author.avatar} alt="" fallback={initials(p.author.name)} />
                  <span className="text-ink-2">{p.author.name}</span>
                  <span aria-hidden>·</span>
                  <time dateTime={p.dateTime}>{p.date}</time>
                  {p.readTime != null && <><span aria-hidden>·</span><span>{p.readTime} min read</span></>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {footer && <div className="text-sm">{footer}</div>}
    </section>
  );
}
