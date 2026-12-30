"use client";

import * as React from "react";
import { MenuIcon, PlayIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

interface Param { name: string; type: string; required?: boolean; text: string }
interface Endpoint { id: string; group: string; title: string; method: "GET" | "POST" | "DELETE"; path: string; text: string; params: Param[]; body?: Record<string, unknown>; answers: { status: number; name: string; body: unknown }[] }

// A sample API. Fill these from your OpenAPI file.
const base = "https://api.halyard.example/v1";
const order = { id: "HA-2041", status: "sent", total: 18900, currency: "EUR", customer: "cus_91" };
const missing = { error: { code: "not_found", message: "There is no order HA-9999." } };
const endpoints: Endpoint[] = [
  { id: "list-orders", group: "Orders", title: "List orders", method: "GET", path: "/orders", text: "Returns your orders, newest first, 20 at a time.", params: [{ name: "status", type: "string", text: "open, sent, delivered or cancelled." }, { name: "limit", type: "number", text: "From 1 to 100. The default is 20." }, { name: "after", type: "string", text: "The last id you have, for the next page." }], answers: [{ status: 200, name: "OK", body: { data: [order], next: null } }, { status: 401, name: "No key", body: { error: { code: "no_key", message: "Send your key in the Authorization header." } } }] },
  { id: "get-order", group: "Orders", title: "Get an order", method: "GET", path: "/orders/{id}", text: "Returns one order with everything in it.", params: [{ name: "id", type: "string", required: true, text: "Such as HA-2041." }], answers: [{ status: 200, name: "OK", body: order }, { status: 404, name: "Not found", body: missing }] },
  { id: "create-order", group: "Orders", title: "Make an order", method: "POST", path: "/orders", text: "Makes an order and holds the stock for 30 minutes.", params: [{ name: "customer", type: "string", required: true, text: "The customer's id." }, { name: "items", type: "object[]", required: true, text: "A product and a quantity for each line." }, { name: "note", type: "string", text: "Printed on the packing slip." }], body: { customer: "cus_91", items: [{ product: "lamp", quantity: 1 }] }, answers: [{ status: 201, name: "Made", body: { ...order, status: "open" } }, { status: 422, name: "Refused", body: { error: { code: "sold_out", message: "Only 0 of lamp are left." } } }] },
  { id: "cancel-order", group: "Orders", title: "Cancel an order", method: "DELETE", path: "/orders/{id}", text: "Cancels an order that has not been sent, and gives the money back.", params: [{ name: "id", type: "string", required: true, text: "Such as HA-2041." }], answers: [{ status: 200, name: "OK", body: { ...order, status: "cancelled" } }, { status: 409, name: "Too late", body: { error: { code: "already_sent", message: "HA-2041 left on 27 December." } } }] },
  { id: "get-product", group: "Products", title: "Get a product", method: "GET", path: "/products/{id}", text: "Returns a product with its price and stock.", params: [{ name: "id", type: "string", required: true, text: "Such as lamp." }], answers: [{ status: 200, name: "OK", body: { id: "lamp", name: "Tern desk lamp", price: 14800, stock: 12 } }] },
];
const tone = { GET: "accent", POST: "success", DELETE: "danger" } as const;

function sample(e: Endpoint, lang: string) {
  const url = base + e.path.replace("{id}", e.group === "Orders" ? "HA-2041" : "lamp");
  const body = e.body && JSON.stringify(e.body, null, 2);
  if (lang === "curl") return [`curl ${e.method === "GET" ? "" : `-X ${e.method} `}${url}`, `  -H "Authorization: Bearer $HALYARD_KEY"`, ...(body ? [`  -H "Content-Type: application/json"`, `  -d '${JSON.stringify(e.body)}'`] : [])].join(" \\\n");
  if (lang === "python") return `import os, requests\n\nr = requests.${e.method.toLowerCase()}(\n    "${url}",\n    headers={"Authorization": f"Bearer {os.environ['HALYARD_KEY']}"},\n${body ? `    json=${JSON.stringify(e.body)},\n` : ""})\nprint(r.json())`;
  return `const res = await fetch("${url}", {\n${e.method === "GET" ? "" : `  method: "${e.method}",\n`}  headers: {\n    Authorization: \`Bearer \${process.env.HALYARD_KEY}\`,\n${body ? `    "Content-Type": "application/json",\n` : ""}  },\n${body ? `  body: JSON.stringify(${body.replace(/\n/g, "\n  ")}),\n` : ""}});\nconst data = await res.json();`;
}

function Try({ e }: { e: Endpoint }) {
  const [lang, setLang] = React.useState("js");
  const [answer, setAnswer] = React.useState(0);
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle");
  const code = sample(e, lang);
  const a = e.answers[answer];
  return (
    <div className="grid min-w-0 content-start gap-4 @4xl:sticky @4xl:top-4">
      <div className="grid gap-2"><Segmented className="justify-self-start" size="sm" aria-label="Language" value={lang} onValueChange={setLang} options={[{ value: "js", label: "JavaScript" }, { value: "python", label: "Python" }, { value: "curl", label: "cURL" }]} /><CodeBlock filename="Request" code={code} syntax={lang === "js"} /></div>
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Answers" className="flex flex-wrap gap-1">{e.answers.map((x, i) => <Button key={x.status} size="sm" variant={i === answer ? "secondary" : "ghost"} aria-pressed={i === answer} onClick={() => setAnswer(i)} className="tabular-nums">{x.status} {x.name}</Button>)}</div>
          {/* Shows the sample answer. Send the request from your own server to make it real. */}
          <Button size="sm" variant="outline" className="ms-auto" loading={state === "busy"} onClick={() => { setState("busy"); setAnswer(0); setTimeout(() => setState("done"), 600); }}><PlayIcon /> Try it</Button>
        </div>
        <CodeBlock filename="Answer" code={JSON.stringify(a.body, null, 2)} className={cn(state === "busy" && "opacity-50")} />
        <p role="status" className="min-h-4 text-xs text-muted">{state === "done" && "A sample answer. Nothing was sent."}</p>
      </div>
    </div>
  );
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function ApiReferenceTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [q, setQ] = React.useState("");
  const [at, setAt] = React.useState(endpoints[0].id);
  const [menu, setMenu] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const e = endpoints.find((x) => x.id === at)!;
  const go = (id: string) => { setAt(id); setMenu(false); /* After the drawer has let go of focus. */ setTimeout(() => heading.current?.focus(), menu ? 350 : 0); };
  const t = q.trim().toLowerCase();
  const found = endpoints.filter((x) => `${x.title} ${x.path} ${x.method}`.toLowerCase().includes(t));
  const i = endpoints.indexOf(e);
  const list = (
    <nav aria-label="Endpoints" className="grid content-start gap-4">
      <SearchField value={q} onValueChange={setQ} aria-label="Search the API" placeholder="Search" />
      {[...new Set(found.map((x) => x.group))].map((g) => (
        <div key={g} className="grid gap-1"><p className="px-2 text-xs font-medium text-muted">{g}</p>{found.filter((x) => x.group === g).map((x) => <button key={x.id} type="button" aria-current={x.id === at ? "page" : undefined} onClick={() => go(x.id)} className="flex min-h-9 items-center justify-between gap-2 rounded-input px-2 text-start text-sm text-ink-2 hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus aria-[current]:bg-paper-3 aria-[current]:font-medium aria-[current]:text-ink">{x.title}<Badge variant={tone[x.method]}>{x.method}</Badge></button>)}</div>
      ))}
      {!found.length && <p className="px-2 text-sm text-muted">Nothing is called that.</p>}
    </nav>
  );
  return (
    <div className="@container min-h-full bg-paper text-ink">
      {!hideNav && <header className="flex items-center justify-between border-b border-rule px-4 py-3 @4xl:px-8"><p className="font-semibold">Halyard API</p><p className="flex items-center gap-2 text-sm text-muted"><code className="hidden font-mono text-xs @md:block">{base}</code><CopyButton value={base} size="icon-sm" variant="ghost" aria-label="Copy the address" /></p></header>}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 @4xl:grid-cols-[224px_minmax(0,1fr)] @4xl:px-8">
        <aside className="hidden @4xl:block">{list}</aside>
        <Sheet open={menu} onOpenChange={setMenu}><SheetTrigger asChild><Button variant="outline" size="sm" className="justify-self-start @4xl:hidden"><MenuIcon /> All endpoints</Button></SheetTrigger><SheetContent side="left" aria-describedby={undefined}><SheetHeader><SheetTitle>Endpoints</SheetTitle></SheetHeader>{list}</SheetContent></Sheet>
        <main className="grid min-w-0 gap-8 @4xl:grid-cols-2">
          <div className="grid min-w-0 content-start gap-8">
            <div className="grid gap-4"><h1 ref={heading} tabIndex={-1} className="text-balance font-display text-3xl font-semibold tracking-tight outline-none">{e.title}</h1><p className="flex min-w-0 items-center gap-3"><Badge variant={tone[e.method]}>{e.method}</Badge><code className="min-w-0 break-all font-mono text-sm">{e.path}</code></p><p className="text-pretty text-ink-2">{e.text}</p></div>
            <section aria-labelledby="params" className="grid gap-3"><h2 id="params" className="font-semibold">{e.body ? "Body" : e.path.includes("{") ? "In the address" : "Query"}</h2><dl className="divide-y divide-rule border-y border-rule">{e.params.map((p) => <div key={p.name} className="grid gap-1 py-4 text-sm"><dt className="flex flex-wrap items-center gap-2"><code className="font-mono font-semibold">{p.name}</code><span className="text-muted">{p.type}</span>{p.required && <Badge variant="warning">Needed</Badge>}</dt><dd className="text-ink-2">{p.text}</dd></div>)}</dl></section>
            <nav aria-label="Next and previous" className="flex justify-between gap-4">{i > 0 ? <Button variant="ghost" onClick={() => go(endpoints[i - 1].id)}>{endpoints[i - 1].title}</Button> : <span />}{i < endpoints.length - 1 && <Button variant="outline" onClick={() => go(endpoints[i + 1].id)}>{endpoints[i + 1].title}</Button>}</nav>
          </div>
          <Try key={e.id} e={e} />
        </main>
      </div>
    </div>
  );
}
