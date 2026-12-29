"use client";

import { useMemo, useState } from "react";
import { DownloadIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataGrid, type GridColumn } from "@/components/ui/data-grid";
import { DescriptionList } from "@/components/ui/description-list";
import { MultiSelect } from "@/components/ui/multi-select";
import { Segmented } from "@/components/ui/segmented";

type Status = "Paid" | "Due" | "Late";
interface Bill { id: string; supplier: string; team: string; month: string; status: Status; amount: number; due: string; owner: string; note: string }
const suppliers: [string, string, number, string, string][] = [
  ["Papel do Porto", "Packing", 1240, "Ines Okafor", "Boxes and tape"], ["Quay Couriers", "Delivery", 3180, "Tomas Reyes", "Parcels inside the city"], ["Northline Post", "Delivery", 2260, "Tomas Reyes", "Parcels abroad"],
  ["Ink & Roll", "Packing", 460, "Ines Okafor", "Label rolls"], ["Fern Hosting", "Software", 890, "Priya Nair", "Servers"], ["Tidewater Rent", "Rooms", 4100, "Marek Zielinski", "Workshop on Fern Road"],
  ["Lumen Power", "Rooms", 610, "Marek Zielinski", "Electricity"], ["Halden Mail", "Software", 120, "Priya Nair", "Email for the team"],
];
// Every figure on the page is worked out from these rows.
const bills: Bill[] = ["October", "November", "December"].flatMap((month, m) => suppliers.map(([supplier, team, base, owner, note], i) => ({
  id: `B-${m + 1}${String(i + 1).padStart(2, "0")}`, supplier, team, month, owner, note,
  status: m < 2 ? (m === 1 && i === 2 ? "Late" : "Paid") : i % 3 === 0 ? "Paid" : "Due",
  amount: base + ((i * 37 + m * 53) % 90), due: `${10 + ((i * 3) % 18)} ${["Nov", "Dec", "Jan"][m]}`,
})));
const tone = { Paid: "success", Due: "neutral", Late: "danger" } as const;
const money = (n: number) => n.toLocaleString("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const columns: GridColumn<Bill>[] = [
  { key: "supplier", header: "Supplier", width: 190, pinned: true, hideable: false, cell: (b) => <span className="font-medium">{b.supplier}</span> },
  { key: "team", header: "Area", width: 110 }, { key: "month", header: "Month", width: 110 },
  { key: "status", header: "Status", width: 100, cell: (b) => <Badge variant={tone[b.status]}>{b.status}</Badge> },
  { key: "due", header: "Due", width: 90, sortable: false }, { key: "owner", header: "Looked after by", width: 160 },
  { key: "amount", header: "Amount", width: 110, align: "right", cell: (b) => <span className="tabular-nums">{money(b.amount)}</span> },
];

/** `hideNav` drops the page header when a host page already provides one. */
export default function GroupedTableTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [group, setGroup] = useState("team");
  const [status, setStatus] = useState<string[]>([]);
  const rows = useMemo(() => bills.filter((b) => !status.length || status.includes(b.status)), [status]);
  const groups = [...new Set(rows.map((b) => b[group as "team"]))].map((name) => { const list = rows.filter((b) => b[group as "team"] === name); return { name, total: list.reduce((n, b) => n + b.amount, 0), open: list.filter((b) => b.status !== "Paid").length }; });
  const total = groups.reduce((n, g) => n + g.total, 0);
  const save = () => {
    const text = [columns.map((c) => c.header), ...rows.map((b) => columns.map((c) => b[c.key]))].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "bills.csv" }).click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-6xl content-start gap-6 p-4 @3xl:p-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          {!hideNav && <div className="grid gap-1"><h1 className="text-2xl font-semibold tracking-tight">Bills</h1><p className="text-sm text-muted">October to December, {money(total)} in {rows.length} bills</p></div>}
          <Button variant="secondary" onClick={save}><DownloadIcon /> Download CSV</Button>
        </header>
        <ul className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-4" aria-label="Totals">
          {groups.slice(0, 4).map((g) => (
            <li key={g.name} className="vx-glass grid gap-2 rounded-panel border border-card-border bg-card p-4 shadow-card">
              <span className="flex items-center justify-between gap-2 text-sm text-muted">{g.name}<span>{g.open ? `${g.open} open` : "All paid"}</span></span>
              <span className="text-2xl font-semibold tabular-nums tracking-tight">{money(g.total)}</span>
              <span aria-hidden className="h-2 overflow-hidden rounded-full bg-paper-3"><span className="block h-full rounded-full bg-accent" style={{ width: `${(g.total / total) * 100}%` }} /></span>
              <span className="text-xs tabular-nums text-muted">{Math.round((g.total / total) * 100)}% of the total</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented size="sm" aria-label="Group by" value={group} onValueChange={setGroup} options={[{ value: "team", label: "By area" }, { value: "month", label: "By month" }, { value: "status", label: "By status" }]} />
          <MultiSelect aria-label="Status" placeholder="Any status" className="w-full @xl:w-56" options={["Paid", "Due", "Late"].map((s) => ({ value: s, label: s }))} value={status} onValueChange={setStatus} />
        </div>
        <DataGrid key={group} label="Bills" rows={rows} columns={columns} groupBy={group as "team"} height={520} detailHeight={148} renderDetail={(b) => <DescriptionList className="p-4" items={[{ id: "for", term: "For", description: b.note }, { id: "number", term: "Number", description: b.id }]} />} />
      </main>
    </div>
  );
}
