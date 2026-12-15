import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ContextPart {
  label: string;
  tokens: number;
}

export interface ContextMeterProps {
  /** What fills the window: instructions, files, messages. */
  parts: ContextPart[];
  /** The model's context window, in tokens. */
  max: number;
  className?: string;
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const fills = ["var(--accent)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/** How full a model's context window is: a small ring for the composer, with what takes the space inside a popover. */
export function ContextMeter({ parts, max, className }: ContextMeterProps) {
  const used = parts.reduce((n, p) => n + p.tokens, 0);
  const share = max > 0 ? Math.min(1, used / max) : 0;
  const percent = Math.round(share * 100);
  const tone = share >= 0.95 ? "var(--danger)" : share >= 0.8 ? "var(--warning)" : "var(--accent)";
  const ring = 2 * Math.PI * 7;
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Context ${percent}% full`}
        className={cn("inline-flex h-8 items-center gap-1.5 rounded-pill px-2.5 text-xs font-medium tabular-nums text-ink-2 hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus", className)}
      >
        <svg aria-hidden viewBox="0 0 18 18" className="size-4 -rotate-90" fill="none" strokeWidth={2.5}>
          <circle cx={9} cy={9} r={7} stroke="var(--track-off)" />
          {share > 0 && <circle cx={9} cy={9} r={7} stroke={tone} strokeLinecap="round" strokeDasharray={`${ring * share} ${ring}`} />}
        </svg>
        {percent}%
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Context window" className="grid w-64 gap-3">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="font-medium">Context window</span>
          <span className="text-xs tabular-nums text-muted">{compact.format(used)} of {compact.format(max)}</span>
        </div>
        <div aria-hidden className="flex h-2 gap-px overflow-hidden rounded-full bg-[color:var(--track-off)]">
          {parts.map((p, i) => <span key={p.label} style={{ width: `${(p.tokens / Math.max(used, max)) * 100}%`, background: fills[i % fills.length] }} />)}
        </div>
        <ul className="grid gap-1.5 text-[13px]">
          {parts.map((p, i) => (
            <li key={p.label} className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full" style={{ background: fills[i % fills.length] }} />
              <span className="flex-1 text-ink-2">{p.label}</span>
              <span className="tabular-nums text-muted">{compact.format(p.tokens)}</span>
            </li>
          ))}
        </ul>
        {share >= 0.8 && <p className="text-xs text-muted">{share >= 1 ? "The window is full. Start a new chat or remove a file." : "Nearly full. Older messages may be left out soon."}</p>}
      </PopoverContent>
    </Popover>
  );
}
