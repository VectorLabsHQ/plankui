"use client";

import { useState } from "react";
import { ArrowLeftIcon, PackageIcon, ShoppingBagIcon, TrashIcon } from "@plankui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { NumberInput } from "@/components/ui/number-input";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

type Category = "Clothing" | "Desk" | "Stickers";
interface Product { id: number; name: string; blurb: string; category: Category; price: number; added: number; sizes?: string[]; colours: string[]; wash: string }
const products: Product[] = [
  { id: 1, name: "On-call hoodie", blurb: "Heavy cotton hoodie with a small Halyard mark on the chest.", category: "Clothing", price: 58, added: 3, sizes: ["S", "M", "L", "XL"], colours: ["Ink", "Sand"], wash: "bg-accent-wash text-accent-wash-ink" },
  { id: 2, name: "All systems tee", blurb: "Soft tee that reads “all systems working” on the back.", category: "Clothing", price: 26, added: 6, sizes: ["S", "M", "L", "XL"], colours: ["White", "Ink"], wash: "bg-success-wash text-success-wash-ink" },
  { id: 3, name: "Incident mug", blurb: "A 350 ml mug for the long nights. Dishwasher safe.", category: "Desk", price: 18, added: 1, colours: ["White", "Ink"], wash: "bg-warning-wash text-warning-wash-ink" },
  { id: 4, name: "Desk notebook", blurb: "A5 dot grid notebook with a page for each on-call week.", category: "Desk", price: 14, added: 4, colours: ["Sand"], wash: "bg-paper-3 text-ink-2" },
  { id: 5, name: "Status sticker pack", blurb: "Eight vinyl stickers: green, amber and red status dots and friends.", category: "Stickers", price: 8, added: 2, colours: ["Mixed"], wash: "bg-success-wash text-success-wash-ink" },
  { id: 6, name: "Laptop sticker", blurb: "One large die-cut Halyard mark, 8 cm wide.", category: "Stickers", price: 4, added: 5, colours: ["Ink", "White"], wash: "bg-accent-wash text-accent-wash-ink" },
];
const views = ["Front", "Back", "Detail"];
interface Line { key: string; product: Product; size?: string; colour: string; qty: number }
const money = (n: number) => `$${n.toFixed(2)}`;
const sorts: Record<string, (a: Product, b: Product) => number> = {
  newest: (a, b) => a.added - b.added,
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

/** `hideNav` drops the page header when a host page already provides one. */
export default function StoreTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("newest");
  const [openId, setOpenId] = useState<number | null>(null);
  const [view, setView] = useState(0);
  const [size, setSize] = useState<string | undefined>();
  const [colour, setColour] = useState("");
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState<Line[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [note, setNote] = useState("");

  const shown = products.filter((p) => (cat === "All" || p.category === cat) && `${p.name} ${p.blurb}`.toLowerCase().includes(q.toLowerCase())).sort(sorts[sort]);
  const open = products.find((p) => p.id === openId);
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const total = cart.reduce((n, l) => n + l.qty * l.product.price, 0);

  const pick = (p: Product) => { setOpenId(p.id); setView(0); setSize(p.sizes?.[1]); setColour(p.colours[0]); setQty(1); setNote(""); };
  const add = () => {
    if (!open) return;
    const key = `${open.id}-${size ?? ""}-${colour}`;
    setCart((c) => (c.some((l) => l.key === key) ? c.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l)) : [...c, { key, product: open, size, colour, qty }]));
    setNote(`Added ${qty} × ${open.name} to the cart.`);
  };
  const setLine = (key: string, n: number) => setCart((c) => (n <= 0 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty: n } : l))));

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-6xl content-start gap-6 p-4 @xl:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!hideNav ? (
            <header className="grid gap-1">
              <h2 className="text-xl">Halyard shop</h2>
              <p className="text-sm text-muted">Clothes and desk things for people on call.</p>
            </header>
          ) : <span />}
          <Button variant="outline" size="sm" onClick={() => setCartOpen(true)} aria-label={`Cart, ${count} items`}><ShoppingBagIcon /> Cart <Badge variant={count ? "accent" : "neutral"} className="tabular-nums">{count}</Badge></Button>
        </div>

        {open ? (
          <article className="grid gap-6">
            <Button variant="ghost" size="sm" onClick={() => setOpenId(null)} className="w-fit"><ArrowLeftIcon className="rtl:rotate-180" /> All products</Button>
            <div className="grid gap-6 @3xl:grid-cols-2">
              <div className="grid content-start gap-3">
                <div role="img" aria-label={`${open.name}, ${views[view].toLowerCase()} view`} className={cn("grid aspect-square place-items-center rounded-panel [&_svg]:size-1/4", open.wash)}>
                  {view === 2 ? <ShoppingBagIcon /> : <PackageIcon className={cn(view === 1 && "-scale-x-100")} />}
                </div>
                <ul className="grid grid-cols-3 gap-2" aria-label="Pictures">
                  {views.map((v, i) => (
                    <li key={v}>
                      <button type="button" onClick={() => setView(i)} aria-pressed={view === i} aria-label={`Show ${v.toLowerCase()} view`} className={cn("grid aspect-[4/3] w-full place-items-center rounded-card border-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", open.wash, view === i ? "border-accent" : "border-transparent")}>
                        {v}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid content-start gap-6">
                <div className="grid gap-2">
                  <Badge className="w-fit">{open.category}</Badge>
                  <h3 className="text-2xl font-semibold leading-tight">{open.name}</h3>
                  <p className="text-xl tabular-nums">{money(open.price)}</p>
                  <p className="text-ink-2">{open.blurb}</p>
                </div>
                {open.sizes && (
                  <div className="grid gap-2">
                    <p aria-hidden className="text-sm font-medium">Size</p>
                    <Segmented aria-label="Size" value={size} onValueChange={setSize} options={open.sizes.map((s) => ({ value: s, label: s }))} className="w-fit" />
                  </div>
                )}
                {open.colours.length > 1 && (
                  <div className="grid gap-2">
                    <p aria-hidden className="text-sm font-medium">Colour</p>
                    <Segmented aria-label="Colour" value={colour} onValueChange={setColour} options={open.colours.map((c) => ({ value: c, label: c }))} className="w-fit" />
                  </div>
                )}
                <div className="grid gap-2">
                  <label htmlFor="store-qty" className="text-sm font-medium">Quantity</label>
                  <NumberInput id="store-qty" value={qty} onValueChange={setQty} min={1} max={10} className="w-fit" />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="lg" onClick={add}>Add to cart</Button>
                  <p role="status" className="text-sm text-success-wash-ink">{note}</p>
                </div>
              </div>
            </div>
          </article>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <SearchField value={q} onValueChange={setQ} placeholder="Search the shop" aria-label="Search the shop" className="min-w-[200px] flex-1 @3xl:max-w-xs" />
              <Segmented size="sm" aria-label="Category" value={cat} onValueChange={setCat} options={["All", "Clothing", "Desk", "Stickers"].map((c) => ({ value: c, label: c }))} />
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger aria-label="Sort by" className="w-44 @3xl:ms-auto"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest first</SelectItem>
                  <SelectItem value="low">Price, low to high</SelectItem>
                  <SelectItem value="high">Price, high to low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p aria-live="polite" className="sr-only">{shown.length} products shown</p>
            {shown.length === 0 ? (
              <EmptyState icon={<ShoppingBagIcon />} title="No products match" description={q ? `Nothing for “${q}”.` : "Nothing in this category yet."} action={<Button variant="secondary" size="sm" onClick={() => { setQ(""); setCat("All"); }}>Clear search and category</Button>} className="py-14" />
            ) : (
              <ul className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-3">
                {shown.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => pick(p)} className="vx-glass grid h-full w-full content-start gap-3 rounded-panel border border-card-border bg-card p-2 text-start shadow-card hover:border-rule-2 focus-visible:outline-2 focus-visible:outline-focus">
                      <span aria-hidden className={cn("grid aspect-[4/3] place-items-center rounded-input [&_svg]:size-12", p.wash)}><PackageIcon /></span>
                      <span className="grid gap-1 px-2 pb-2">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold">{p.name}</span>
                          <span className="tabular-nums">{money(p.price)}</span>
                        </span>
                        <span className="text-sm text-muted">{p.category}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Cart</SheetTitle>
            <SheetDescription>{count ? `${count} ${count === 1 ? "item" : "items"}` : "Nothing in it yet."}</SheetDescription>
          </SheetHeader>
          {cart.length === 0 ? (
            <EmptyState icon={<ShoppingBagIcon />} title="Your cart is empty" description="Open a product and choose Add to cart." className="py-10" />
          ) : (
            <ul className="grid divide-y divide-rule">
              {cart.map((l) => (
                <li key={l.key} className="grid gap-2 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid gap-1">
                      <p className="font-medium">{l.product.name}</p>
                      <p className="text-sm text-muted">{[l.size, l.colour].filter(Boolean).join(", ")} · {money(l.product.price)} each</p>
                    </div>
                    <IconButton size="icon-sm" label={`Remove ${l.product.name}`} icon={<TrashIcon />} onClick={() => setLine(l.key, 0)} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <NumberInput aria-label={`Quantity of ${l.product.name}`} value={l.qty} onValueChange={(n) => setLine(l.key, n)} min={0} max={10} />
                    <span className="tabular-nums">{money(l.qty * l.product.price)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <SheetFooter className="mt-auto grid gap-3 border-t border-rule pt-4">
            <p className="flex items-baseline justify-between font-semibold" aria-live="polite">
              <span>Total</span><span className="tabular-nums">{money(total)}</span>
            </p>
            <p className="text-xs text-muted">Shipping and tax are worked out at checkout.</p>
            {/* The template takes no payment; send `cart` to your own checkout here. */}
            <Button variant="secondary" disabled={!cart.length}>Go to checkout</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
