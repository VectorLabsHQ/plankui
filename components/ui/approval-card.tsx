"use client";

import * as React from "react";
import { CheckIcon, ShieldIcon, XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalCardProps {
  /** What the agent wants to do, as a short question or request. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The command, file list or message being approved. */
  children?: React.ReactNode;
  /** The decision, when your app holds it. Leave out to let the card keep its own. */
  status?: ApprovalStatus;
  /** Return a promise to show a spinner until the work is accepted. A rejected promise brings the buttons back. */
  onApprove?: () => void | Promise<unknown>;
  onReject?: () => void | Promise<unknown>;
  approveLabel?: string;
  rejectLabel?: string;
  /** Use a red approve button for something that cannot be undone. */
  destructive?: boolean;
  className?: string;
}

/** Asks a person before an agent acts. After the choice, the buttons give way to a line saying what was decided. */
export function ApprovalCard({ title, description, children, status, onApprove, onReject, approveLabel = "Approve", rejectLabel = "Reject", destructive, className }: ApprovalCardProps) {
  const [own, setOwn] = React.useState<ApprovalStatus>("pending");
  const [busy, setBusy] = React.useState<ApprovalStatus | null>(null);
  const [failed, setFailed] = React.useState(false);
  const result = React.useRef<HTMLParagraphElement>(null);
  const decidedHere = React.useRef(false);
  const id = React.useId();
  const now = status ?? own;

  // The pressed button is gone, so focus moves to the result instead of back to the top of the page.
  React.useEffect(() => {
    if (now !== "pending" && decidedHere.current) result.current?.focus();
  }, [now]);

  const decide = async (next: ApprovalStatus, run?: () => void | Promise<unknown>) => {
    setBusy(next);
    setFailed(false);
    decidedHere.current = true;
    try {
      await run?.();
      setOwn(next);
    } catch {
      decidedHere.current = false;
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby={id} className={cn("vx-glass grid w-full max-w-md gap-3 rounded-panel border border-card-border bg-card p-4 text-ink shadow-card", className)}>
      <div className="flex items-start gap-3">
        <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-input [&_svg]:size-[18px]", destructive ? "bg-danger-wash text-danger-wash-ink" : "bg-accent-wash text-accent-wash-ink")}>
          <ShieldIcon />
        </span>
        <div className="grid min-w-0 gap-0.5">
          <h3 id={id} className="text-sm font-semibold">{title}</h3>
          {description && <p className="text-sm text-muted">{description}</p>}
        </div>
      </div>
      {children && <div className="min-w-0 overflow-x-auto rounded-input bg-paper-2 px-3 py-2.5 text-[13px] text-ink-2">{children}</div>}
      {now === "pending" ? (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="secondary" disabled={busy !== null} loading={busy === "rejected"} onClick={() => decide("rejected", onReject)}>{rejectLabel}</Button>
          <Button size="sm" variant={destructive ? "danger" : "primary"} disabled={busy !== null} loading={busy === "approved"} onClick={() => decide("approved", onApprove)}>{approveLabel}</Button>
        </div>
      ) : (
        <p ref={result} tabIndex={-1} className="vx-fade-up flex items-center gap-2 text-sm font-medium outline-none">
          {now === "approved" ? <CheckIcon aria-hidden className="vx-check size-4 text-success" /> : <XIcon aria-hidden className="size-4 text-muted" />}
          {now === "approved" ? "Approved" : "Rejected"}
        </p>
      )}
      <p role="alert" className={cn("text-sm text-danger", !failed && "sr-only")}>{failed && "That did not go through. Try again."}</p>
    </section>
  );
}
