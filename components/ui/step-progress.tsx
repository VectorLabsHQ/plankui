import { cn } from "@/lib/cn";

export interface StepProgressProps {
  /** The names of the steps, in order. */
  steps: string[];
  /** The step people are on, from 0. The number of steps means all done. */
  current: number;
  /** Say what comes after this one. */
  next?: boolean;
  className?: string;
}

/** Where people are in a few steps, on two slim lines. It fits a phone, where a full stepper does not. */
export function StepProgress({ steps, current, next = true, className }: StepProgressProps) {
  const done = current >= steps.length;
  const at = Math.max(0, Math.min(current, steps.length - 1));
  return (
    <div className={cn("grid w-full gap-3 text-ink", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <p className="font-medium">{done ? "All done" : steps[at]}</p>
        <p className="tabular-nums text-muted">{done ? `${steps.length} of ${steps.length}` : `Step ${at + 1} of ${steps.length}`}{next && !done && steps[at + 1] && `, then ${steps[at + 1]}`}</p>
      </div>
      <div role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done ? steps.length : at} aria-valuetext={done ? "All steps done" : `Step ${at + 1} of ${steps.length}, ${steps[at]}`} className="flex gap-1">
        {steps.map((s, i) => (
          <span key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-paper-3">
            <span className={cn("block size-full origin-left rounded-full bg-accent transition-transform duration-[var(--dur-spring)] ease-[var(--spring)] motion-reduce:transition-none rtl:origin-right", i < current ? "scale-x-100" : i === current ? "scale-x-50" : "scale-x-0")} />
          </span>
        ))}
      </div>
    </div>
  );
}
