import * as React from "react";
import { SearchIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Chip } from "./chip";
import { EmptyState } from "./empty-state";

export interface SearchResult {
  id: string;
  title: string;
  href: string;
  /** A line of text that may contain the query. */
  snippet?: string;
  /** Where it lives, such as "Docs › Billing". */
  meta?: string;
}

export interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  /** Active filters, shown as removable chips. */
  filters?: { id: string; label: string }[];
  onRemoveFilter?: (id: string) => void;
  /** Shown in the empty state when filters are on. */
  onClearFilters?: () => void;
  className?: string;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Wraps each match of the query in <mark>, case-insensitively. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escape(q)})`, "gi"));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-accent-wash px-0.5 text-accent-wash-ink">{p}</mark> : p))}</>;
}

/** Search results for a query: a heading with the count, removable filter chips, matches highlighted, and an empty state. */
export function SearchResults({ query, results, filters = [], onRemoveFilter, onClearFilters, className }: SearchResultsProps) {
  const n = results.length;
  return (
    <section aria-label="Search results" className={cn("grid gap-4 text-ink", className)}>
      <div className="grid gap-2">
        <h2 aria-live="polite" className="text-lg font-semibold">
          {n} {n === 1 ? "result" : "results"} for “{query}”
        </h2>
        {filters.length > 0 && (
          <ul aria-label="Filters" className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <li key={f.id}><Chip variant="accent" onRemove={onRemoveFilter ? () => onRemoveFilter(f.id) : undefined}>{f.label}</Chip></li>
            ))}
          </ul>
        )}
      </div>
      {n === 0 ? (
        <EmptyState
          icon={<SearchIcon />}
          title="Nothing matches"
          description={filters.length ? "Try removing a filter or searching for a shorter word." : "Check the spelling or search for a shorter word."}
          action={filters.length > 0 && onClearFilters ? <Button variant="secondary" onClick={onClearFilters}>Clear filters</Button> : undefined}
        />
      ) : (
        <ol className="grid divide-y divide-rule">
          {results.map((r) => (
            <li key={r.id} className="grid gap-1 py-3 first:pt-0">
              {r.meta && <span className="text-xs text-muted">{r.meta}</span>}
              <a href={r.href} className="font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-focus">
                <Highlight text={r.title} query={query} />
              </a>
              {r.snippet && <p className="text-sm text-ink-2"><Highlight text={r.snippet} query={query} /></p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
