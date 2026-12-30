"use client";

import * as React from "react";
import { CheckIcon, LockIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export interface UpgradePromptProps {
  /** What people were about to do, such as "Add a fourth project". */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** What the bigger plan adds. Three is plenty. */
  gains?: string[];
  /** The price in words, such as "€12 a month, stop any time". */
  price?: React.ReactNode;
  actionText?: string;
  onUpgrade: () => void;
  /** Leave it out when there is no way past. */
  onDismiss?: () => void;
  /** A slim line for the top of a page. */
  slim?: boolean;
  className?: string;
}

/** Says what a bigger plan adds, at the moment someone meets a limit. */
export function UpgradePrompt({ title, description, gains = [], price, actionText = "See plans", onUpgrade, onDismiss, slim, className }: UpgradePromptProps) {
  const id = React.useId();
  if (slim) return (
    <div role="group" aria-labelledby={id} className={cn("flex w-full items-center gap-2 rounded-card bg-accent-wash px-4 py-2 text-sm text-accent-wash-ink", className)}>
      <p id={id} className="min-w-0 flex-1 basis-48 font-medium">{title}</p>
      <Button size="sm" onClick={onUpgrade}>{actionText}</Button>
      {onDismiss && <IconButton label="Hide" icon={<XIcon />} size="icon-sm" onClick={onDismiss} />}
    </div>
  );
  return (
    <section aria-labelledby={id} className={cn("vx-glass grid w-full max-w-md gap-6 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="grid gap-3">
        <span aria-hidden className="grid size-10 place-items-center rounded-card bg-accent-wash text-accent-wash-ink"><LockIcon className="size-5" /></span>
        <h2 id={id} className="text-xl font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {gains.length > 0 && <ul className="grid gap-2 text-sm">{gains.map((g) => <li key={g} className="flex gap-2"><CheckIcon aria-hidden className="mt-1 size-3.5 shrink-0 text-accent" />{g}</li>)}</ul>}
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onUpgrade}>{actionText}</Button>
        {onDismiss && <Button variant="ghost" onClick={onDismiss}>Not now</Button>}
        {price && <p className="ms-auto text-xs text-muted">{price}</p>}
      </div>
    </section>
  );
}
