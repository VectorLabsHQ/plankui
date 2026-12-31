"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, CopyIcon, HeadingIcon, ImageIcon, LinkIcon, MinusIcon, MonitorIcon, QuoteIcon, SmartphoneIcon, TrashIcon, TypeIcon, UndoIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";

type Kind = "Heading" | "Text" | "Button" | "Picture" | "Quote" | "Divider";
type Align = "left" | "center";
interface Block { id: number; kind: Kind; text: string; align: Align }
const kinds: { kind: Kind; icon: React.ReactNode; text: string }[] = [
  { kind: "Heading", icon: <HeadingIcon />, text: "New heading" },
  { kind: "Text", icon: <TypeIcon />, text: "Write something here." },
  { kind: "Button", icon: <LinkIcon />, text: "Read more" },
  { kind: "Picture", icon: <ImageIcon />, text: "Describe the picture" },
  { kind: "Quote", icon: <QuoteIcon />, text: "A sentence worth repeating." },
  { kind: "Divider", icon: <MinusIcon />, text: "" },
];
const start: Block[] = [
  { id: 1, kind: "Heading", text: "The harbour pool opens on Saturday", align: "left" },
  { id: 2, kind: "Text", text: "Three lanes, a slope for beginners and hot soup after eleven. Bring a towel and a friend.", align: "left" },
  { id: 3, kind: "Picture", text: "The pool at sunrise", align: "left" },
  { id: 4, kind: "Button", text: "Book a lane", align: "left" },
];

function View({ block: b }: { block: Block }) {
  const side = b.align === "center" ? "text-center" : "text-start";
  if (b.kind === "Heading") return <h2 className={cn("text-balance font-display text-3xl font-semibold tracking-tight", side)}>{b.text}</h2>;
  if (b.kind === "Text") return <p className={cn("whitespace-pre-wrap text-ink-2", side)}>{b.text}</p>;
  if (b.kind === "Quote") return <blockquote className={cn("text-lg font-medium", side, b.align === "left" && "border-s-2 border-accent ps-4")}>{b.text}</blockquote>;
  if (b.kind === "Divider") return <hr className="my-2 border-rule-2" />;
  if (b.kind === "Button") return <p className={side}><span className="inline-flex h-10 items-center rounded-input bg-accent px-4 text-sm font-medium text-accent-ink">{b.text}</span></p>;
  // Drawn, so the template needs no files. Show the uploaded picture here.
  return (
    <svg role="img" aria-label={b.text} viewBox="0 0 320 150" className="block w-full rounded-card">
      <rect width="320" height="150" fill="var(--accent-wash)" /><circle cx="232" cy="74" r="26" fill="var(--warning)" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M-10 ${84 + i * 18}q20 -10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V160H-10Z`} fill="var(--accent)" opacity={0.3 + i * 0.2} />)}
    </svg>
  );
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function PageEditorTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [blocks, setBlocks] = React.useState(start);
  const [past, setPast] = React.useState<Block[][]>([]);
  const [at, setAt] = React.useState<number | null>(1);
  const [tab, setTab] = React.useState("edit");
  const [size, setSize] = React.useState("desktop");
  const [published, setPublished] = React.useState(start);
  const next = React.useRef(5);
  // The field being typed in, so one undo takes back a whole edit and not one letter.
  const typing = React.useRef<number | null>(null);
  const id = React.useId();
  const index = blocks.findIndex((b) => b.id === at);
  const one = blocks[index];

  const commit = (to: Block[], edit: number | null = null) => {
    if (edit === null || typing.current !== edit) setPast((p) => [...p.slice(-49), blocks]);
    typing.current = edit;
    setBlocks(to);
  };
  const undo = () => {
    typing.current = null;
    setBlocks(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
  };
  const insert = (b: Omit<Block, "id">) => {
    const made = { ...b, id: next.current++ };
    const to = index < 0 ? blocks.length : index + 1;
    commit([...blocks.slice(0, to), made, ...blocks.slice(to)]);
    setAt(made.id);
    setTab("edit");
  };
  const move = (by: -1 | 1) => { const to = [...blocks]; to.splice(index + by, 0, ...to.splice(index, 1)); commit(to); };
  const remove = () => { commit(blocks.filter((b) => b.id !== at)); setAt(blocks[index + 1]?.id ?? blocks[index - 1]?.id ?? null); };
  const edit = (p: Partial<Block>) => commit(blocks.map((b) => (b.id === at ? { ...b, ...p } : b)), "text" in p ? at : null);

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="grid min-h-[80dvh] grid-rows-[auto_minmax(0,1fr)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-3">
          {hideNav ? <span /> : <h1 className="font-semibold">Harbour pool</h1>}
          <div className="flex items-center gap-2">
            <Segmented aria-label="Preview width" size="sm" value={size} onValueChange={setSize} options={[{ value: "desktop", label: <><MonitorIcon className="size-4" /><span className="sr-only">Desktop</span></> }, { value: "phone", label: <><SmartphoneIcon className="size-4" /><span className="sr-only">Phone</span></> }]} />
            <IconButton size="icon-sm" label="Undo" icon={<UndoIcon />} disabled={!past.length} onClick={undo} />
            {/* Save `blocks` to your API here. */}
            <Button size="sm" disabled={blocks === published} onClick={() => setPublished(blocks)}>{blocks === published ? "Published" : "Publish"}</Button>
          </div>
        </header>
        <main className="grid content-start @3xl:grid-cols-[minmax(0,1fr)_304px] @3xl:content-stretch">
          <section aria-label="Page" className="bg-paper-3 p-4 @3xl:p-8">
            <div className={cn("mx-auto grid gap-1 rounded-card border border-card-border bg-paper p-4 shadow-card transition-[max-width] duration-[var(--dur-short)] @3xl:p-6", size === "phone" ? "max-w-[375px]" : "max-w-3xl")}>
              {blocks.length === 0 && <p className="py-16 text-center text-muted">An empty page. Add a block to start.</p>}
              {blocks.map((b) => (
                <button key={b.id} type="button" aria-label={`${b.kind}${b.text ? `: ${b.text}` : ""}`} aria-pressed={b.id === at} onClick={() => { setAt(b.id); setTab("edit"); }} className={cn("block w-full cursor-pointer rounded-input p-3 outline-2 -outline-offset-2", b.id === at ? "outline-accent focus-visible:outline-4" : "outline-transparent hover:outline-rule-2 focus-visible:outline-focus")}>
                  <View block={b} />
                </button>
              ))}
            </div>
          </section>
          <aside aria-label="Editing" className="border-rule p-4 @max-3xl:row-start-1 @max-3xl:border-b @3xl:border-s">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="w-full"><TabsTrigger value="blocks" className="flex-1">Blocks</TabsTrigger><TabsTrigger value="edit" className="flex-1">Properties</TabsTrigger></TabsList>
              <TabsContent value="blocks">
                <ul className="grid grid-cols-3 gap-2 @3xl:grid-cols-2">
                  {kinds.map((k) => (
                    <li key={k.kind}><button type="button" onClick={() => insert({ kind: k.kind, text: k.text, align: "left" })} className="grid w-full justify-items-center gap-2 rounded-card border border-card-border bg-card p-4 text-sm font-medium shadow-card hover:border-rule-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&_svg]:size-5 [&_svg]:text-muted">{k.icon}{k.kind}</button></li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="edit">
                {!one ? <p className="py-8 text-center text-sm text-muted">Pick a block on the page to change it.</p> : (
                  <div className="grid gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-semibold">{one.kind}</h2>
                      <div className="flex">
                        <IconButton size="icon-sm" label="Move up" icon={<ArrowUpIcon />} disabled={index === 0} onClick={() => move(-1)} />
                        <IconButton size="icon-sm" label="Move down" icon={<ArrowDownIcon />} disabled={index === blocks.length - 1} onClick={() => move(1)} />
                        <IconButton size="icon-sm" label="Duplicate" icon={<CopyIcon />} onClick={() => insert(one)} />
                        <IconButton size="icon-sm" label="Delete" icon={<TrashIcon />} onClick={remove} />
                      </div>
                    </div>
                    {one.kind === "Divider" ? <p className="text-sm text-muted">A line between two parts of the page.</p> : (
                      <div className="grid gap-2">
                        <label htmlFor={id} className="text-sm font-medium">{one.kind === "Picture" ? "Description" : "Text"}</label>
                        {one.kind === "Text" || one.kind === "Quote" || one.kind === "Heading"
                          ? <Textarea id={id} rows={one.kind === "Heading" ? 2 : 4} value={one.text} onChange={(e) => edit({ text: e.target.value })} onBlur={() => { typing.current = null; }} />
                          : <Input id={id} value={one.text} onChange={(e) => edit({ text: e.target.value })} onBlur={() => { typing.current = null; }} />}
                      </div>
                    )}
                    {one.kind !== "Divider" && one.kind !== "Picture" && (
                      <div className="grid justify-items-start gap-2"><span aria-hidden className="text-sm font-medium">Align</span><Segmented aria-label="Align" size="sm" value={one.align} onValueChange={(v) => edit({ align: v as Align })} options={[{ value: "left", label: "Left" }, { value: "center", label: "Centre" }]} /></div>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </aside>
        </main>
      </div>
    </div>
  );
}
