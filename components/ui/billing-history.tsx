import * as React from "react";
import { DownloadIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export interface Invoice {
  id: string;
  /** The date as you want it shown, such as "1 November 2026". */
  date: string;
  /** What was billed, such as "Team plan, 7 seats". */
  description?: string;
  /** The amount as you want it shown, such as "$203.00". */
  amount: string;
  status: "paid" | "due" | "failed" | "refunded";
  /** A link to the PDF. Leave it out to hide the download. */
  href?: string;
}

export interface BillingHistoryProps {
  invoices: Invoice[];
  title?: React.ReactNode;
  /** Shown when there are no invoices. */
  emptyText?: React.ReactNode;
  /** A control beside the title, such as "Download all". */
  action?: React.ReactNode;
  className?: string;
}

const tone = { paid: "success", due: "warning", failed: "danger", refunded: "neutral" } as const;
const word = { paid: "Paid", due: "Due", failed: "Failed", refunded: "Refunded" };

/** Past invoices in a table: date, what was billed, amount, status and a PDF link. */
export function BillingHistory({ invoices, title = "Billing history", emptyText = "No invoices yet. Your first one appears after the first payment.", action, className }: BillingHistoryProps) {
  return (
    <section className={cn("vx-glass grid gap-4 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        {action}
      </div>
      {invoices.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">{emptyText}</p>
      ) : (
        // relative keeps the sr-only label inside the scroller, so it cannot widen the page.
        <div className="relative overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead><span className="sr-only">Download</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="whitespace-nowrap">{v.date}</TableCell>
                  <TableCell>
                    <span className="grid">
                      <span className="whitespace-nowrap font-medium">{v.id}</span>
                      {v.description && <span className="whitespace-nowrap text-sm text-muted">{v.description}</span>}
                    </span>
                  </TableCell>
                  <TableCell><Badge variant={tone[v.status]}>{word[v.status]}</Badge></TableCell>
                  <TableCell className="text-right tabular-nums">{v.amount}</TableCell>
                  <TableCell className="text-right">
                    {v.href && (
                      <a
                        href={v.href}
                        download
                        aria-label={`Download invoice ${v.id}`}
                        className="inline-grid size-8 place-items-center rounded-input text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
                      >
                        <DownloadIcon className="size-4" />
                      </a>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
