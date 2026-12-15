"use client";

import * as React from "react";
import { OrbitIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface ThinkingProps {
  /** Labels shown in turn while the agent works. */
  steps?: string[];
  /** Milliseconds per step. */
  interval?: number;
  className?: string;
}

/** A shimmering status line for an agent at work. It cycles through steps and announces each one politely. */
export function Thinking({ steps = ["Thinking", "Searching the docs", "Reading files", "Writing the answer"], interval = 1800, className }: ThinkingProps) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    const t = window.setInterval(() => setI((x) => (x + 1) % steps.length), interval);
    return () => window.clearInterval(t);
  }, [steps.length, interval]);
  return (
    <div role="status" aria-live="polite" className={cn("flex items-center gap-2 text-sm", className)}>
      <OrbitIcon className="vx-orbit-slow size-4 text-accent" aria-hidden />
      <span key={i} className="vx-shimmer-text vx-fade-up font-medium">{steps[i % steps.length]}</span>
    </div>
  );
}
