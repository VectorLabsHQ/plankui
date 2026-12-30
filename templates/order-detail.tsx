"use client";

import * as React from "react";
import { ArrowLeftIcon, CheckIcon, CreditCardIcon, MessageIcon, PackageIcon, RotateCcwIcon, TruckIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";

const lines = [
  { id: "tern", name: "Tern desk lamp", option: "Moss", count: 1, price: 148 },
  { id: "bulb", name: "E14 bulb, 6 W", option: "Warm white", count: 2, price: 9 },
  { id: "tray", name: "Desk tray", option: "Oak", count: 1, price: 42 },
];
const SHIPPING = 8;
const subtotal = lines.reduce((n, l) => n + l.count * l.price, 0);
const total = subtotal + SHIPPING;
const money = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2 })}`;
const steps = { paid: "Ready to pack", shipped: "On its way", refunded: "Refunded" } as const;
const tones = { paid: "warning", shipped: "accent", refunded: "neutral" } as const;

/** `hideNav` drops the page header when a host page already provides one. */
export default function OrderDetailTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [state, setState] = React.useState<keyof typeof steps>("paid");
  const [events, setEvents] = React.useState<TimelineItem[]>([
    { title: "Payment received", time: "09:14", body: `${money(total)} by card`, icon: <CreditCardIcon />, tone: "success" },
    { title: "Order placed", time: "09:13", body: "From the web shop", icon: <PackageIcon /> },
  ]);
  const [note, setNote] = React.useState("");
  const id = React.useId();
  // Each of these is where you call your API.
  const log = (e: TimelineItem) => setEvents((s) => [{ time: "Now", ...e }, ...s]);
  const ship = () => { setState("shipped"); log({ title: "Marked as shipped", body: "The customer got the tracking link", icon: <TruckIcon />, tone: "accent" }); };
  const refund = () => { setState("refunded"); log({ title: `Refunded ${money(total)}`, body: "Back on the card in 3 to 5 days", icon: <RotateCcwIcon />, tone: "warning" }); };
  const save = (e: React.FormEvent) => { e.preventDefault(); if (!note.trim()) return; log({ title: "Note", body: note.trim(), icon: <MessageIcon /> }); setNote(""); };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 @3xl:px-8">
        {!hideNav && <header><Button asChild variant="ghost" size="sm" className="-ms-3"><a href="#orders"><ArrowLeftIcon className="rtl:rotate-180" /> Orders</a></Button></header>}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid gap-1">
            <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">Order 1047 <Badge variant={tones[state]}>{steps[state]}</Badge></h1>
            <p className="text-sm text-muted">29 December 2026 at 09:13</p>
          </div>
          <div className="flex gap-2">
            <Dialog>
              <DialogTrigger asChild><Button variant="outline" disabled={state === "refunded"}>Refund</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Refund {money(total)}?</DialogTitle><DialogDescription>The whole order goes back to the customer's card. This cannot be undone.</DialogDescription></DialogHeader>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Keep the order</Button></DialogClose>
                  <DialogClose asChild><Button variant="danger" onClick={refund}>Refund {money(total)}</Button></DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button disabled={state !== "paid"} onClick={ship}>{state === "shipped" ? <><CheckIcon /> Shipped</> : <><TruckIcon /> Mark as shipped</>}</Button>
          </div>
        </div>
        <main className="grid gap-6 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-6">
            <Card>
              <CardHeader><CardTitle>Items</CardTitle></CardHeader>
              <CardContent className="grid gap-4">
                <Table>
                  <TableHeader><TableRow><TableHead>Item</TableHead><TableHead className="text-end">Count</TableHead><TableHead className="text-end">Total</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {lines.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell>{l.name}<span className="block font-normal text-muted">{l.option}</span></TableCell>
                        <TableCell className="text-end font-normal tabular-nums">{l.count}</TableCell>
                        <TableCell className="text-end font-normal tabular-nums">{money(l.count * l.price)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <dl className="ms-auto grid w-full max-w-64 grid-cols-2 gap-2 px-3 text-sm">
                  <dt className="text-muted">Items</dt><dd className="text-end tabular-nums">{money(subtotal)}</dd>
                  <dt className="text-muted">Shipping</dt><dd className="text-end tabular-nums">{money(SHIPPING)}</dd>
                  <dt className="text-base font-semibold">Total</dt><dd className="text-end text-base font-semibold tabular-nums">{money(total)}</dd>
                </dl>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>History</CardTitle></CardHeader>
              <CardContent className="grid gap-6">
                <form onSubmit={save} className="grid gap-2">
                  <label htmlFor={`${id}-note`} className="text-sm font-medium">Add a note for your team</label>
                  <Textarea id={`${id}-note`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Customer asked for a gift box" />
                  <Button type="submit" size="sm" variant="secondary" className="justify-self-end" disabled={!note.trim()}>Save note</Button>
                </form>
                <Timeline items={events} />
              </CardContent>
            </Card>
          </div>
          <Card className="self-start">
            <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
            <CardContent className="grid gap-6 text-sm">
              <div className="grid gap-1">
                <p className="font-medium">Tomas Reyes</p>
                <p className="flex items-center gap-2 text-muted"><span className="min-w-0 truncate">tomas@reyes.example</span><CopyButton value="tomas@reyes.example" /></p>
              </div>
              <div className="grid gap-1"><h3 className="text-muted">Ships to</h3><address className="not-italic leading-relaxed">Tomas Reyes<br />Quay Street<br />Old Harbour, Porto</address></div>
              <div className="grid gap-1"><h3 className="text-muted">Earlier orders</h3><p>Two, the last in October</p></div>
              <div className="grid gap-1"><h3 className="text-muted">Payment check</h3><p>Card and delivery address match</p></div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
