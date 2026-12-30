"use client";

import { useEffect, useRef, useState } from "react";
import { HashIcon, MenuIcon, SendIcon, UsersIcon, XIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { ReactionBar, type Reaction } from "@/components/ui/reaction-bar";
import { SearchField } from "@/components/ui/search-field";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";

interface Message { id: number; from: string; time: string; text: string; reactions?: Reaction[]; replies?: Message[] }
interface Room { id: string; name: string; about: string; person?: "online" | "away"; unread?: number; messages: Message[] }
const me = "Lena Holm";
const start: Room[] = [
  { id: "launch", name: "launch", about: "Everything for the January release", messages: [
    { id: 1, from: "Tomas Reyes", time: "09:12", text: "The print queue held up over the weekend. 4,100 labels and no retries.", reactions: [{ emoji: "🎉", label: "party", count: 3 }] }, // taste-skill-ignore: a person's reaction
    { id: 2, from: "Priya Nair", time: "09:20", text: "Good. Can we turn the new queue on for every shop today?", replies: [
      { id: 21, from: "Tomas Reyes", time: "09:24", text: "Yes, after lunch. I want one more look at the Lisbon printers." },
      { id: 22, from: "Marek Zielinski", time: "09:31", text: "I am there until 14:00, so I can watch the first batch." },
    ] },
    { id: 3, from: "Marek Zielinski", time: "09:48", text: "Release notes are ready for a read. Two lines about the queue, one about paper sizes." },
  ] },
  { id: "design", name: "design", about: "Work in progress, all of it", unread: 2, messages: [
    { id: 4, from: "Ines Okafor", time: "08:55", text: "New empty states are in the file. The one for Orders is my favourite." },
    { id: 5, from: "Ines Okafor", time: "08:56", text: "The error page still needs a better first sentence." },
  ] },
  { id: "support", name: "support", about: "Questions from shops", messages: [{ id: 6, from: "Priya Nair", time: "Yesterday", text: "Corner Bakery asks if they can print two labels per order. I said it is coming this month." }] },
  { id: "ines", name: "Ines Okafor", about: "Designer, Porto", person: "online", messages: [{ id: 7, from: "Ines Okafor", time: "08:40", text: "Coffee before the review?" }] },
  { id: "marek", name: "Marek Zielinski", about: "Engineer, Lisbon", person: "away", messages: [] },
];
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");

function Row({ m, onReact, onThread, small }: { m: Message; onReact?: (emoji: string, on: boolean) => void; onThread?: () => void; small?: boolean }) {
  return (
    <li className="flex gap-3 rounded-card px-2 py-2 hover:bg-paper-2">
      <Avatar size="sm" fallback={initials(m.from)} alt="" />
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="flex flex-wrap items-baseline gap-x-2"><span className="text-sm font-semibold">{m.from}</span><time className="text-xs text-muted">{m.time}</time></p>
        <p className="whitespace-pre-wrap break-words text-sm leading-6">{m.text}</p>
        {!small && <div className="flex flex-wrap items-center gap-2"><ReactionBar reactions={m.reactions ?? []} onReact={onReact} /><Button size="sm" variant="ghost" onClick={onThread}>{m.replies?.length ? `${m.replies.length} ${m.replies.length === 1 ? "reply" : "replies"}` : "Reply"}</Button></div>}
      </div>
    </li>
  );
}

function Write({ label, onSend }: { label: string; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const send = () => { if (!text.trim()) return; onSend(text.trim()); setText(""); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-rule p-3">
      <Textarea rows={1} aria-label={label} placeholder={label} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} className="max-h-40 min-h-9 flex-1 [field-sizing:content]" />
      <IconButton type="submit" variant="primary" label="Send" icon={<SendIcon />} disabled={!text.trim()} />
    </form>
  );
}

/** `hideNav` drops the workspace name when a host page already provides one. */
export default function TeamMessagingTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [rooms, setRooms] = useState(start);
  const [at, setAt] = useState("launch");
  const [thread, setThread] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const room = rooms.find((r) => r.id === at)!;
  const topic = room.messages.find((m) => m.id === thread);
  const shown = room.messages.filter((m) => `${m.from} ${m.text}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => { if (end.current) end.current.scrollTop = end.current.scrollHeight; }, [at, room.messages.length]);

  const change = (messages: (m: Message[]) => Message[]) => setRooms((all) => all.map((r) => (r.id === at ? { ...r, messages: messages(r.messages) } : r)));
  const mine = (text: string): Message => ({ id: Date.now(), from: me, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }), text });
  const react = (id: number, emoji: string, on: boolean) => change((ms) => ms.map((m) => {
    if (m.id !== id) return m;
    const list = m.reactions ?? [];
    return { ...m, reactions: list.some((r) => r.emoji === emoji) ? list.map((r) => (r.emoji === emoji ? { ...r, mine: on } : r)) : [...list, { emoji, label: emoji, count: 0, mine: on }] };
  }));
  const go = (id: string) => { setAt(id); setThread(null); setQuery(""); setMenu(false); setRooms((all) => all.map((r) => (r.id === id ? { ...r, unread: undefined } : r))); };

  const nav = (
    <nav aria-label="Rooms" className="grid content-start gap-6 p-3">
      {!hideNav && <p className="px-2 pt-1 font-display text-lg font-semibold">Halyard</p>}
      {[["Rooms", rooms.filter((r) => !r.person)], ["People", rooms.filter((r) => r.person)]].map(([title, list]) => (
        <div key={title as string} className="grid gap-1">
          <h2 className="px-2 text-sm text-muted">{title as string}</h2>
          <ul className="grid gap-1">
            {(list as Room[]).map((r) => (
              <li key={r.id}>
                <button type="button" aria-current={r.id === at ? "page" : undefined} onClick={() => go(r.id)} className={cn("flex h-9 w-full items-center gap-2 rounded-input px-2 text-start text-sm hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus", r.id === at && "bg-paper-3 font-medium", r.unread && "font-semibold")}>
                  {r.person ? <Avatar size="sm" className="size-6 text-xs" fallback={initials(r.name)} alt="" status={r.person} /> : <HashIcon aria-hidden className="mx-1 size-4 text-muted" />}
                  <span className="min-w-0 flex-1 truncate">{r.name}</span>
                  {r.unread && <Badge variant="accent">{r.unread}<span className="sr-only"> unread</span></Badge>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="@container h-full min-h-[40rem] bg-paper text-ink">
      <div className={cn("grid h-full min-h-[40rem] @3xl:grid-cols-[15rem_minmax(0,1fr)]", topic && "@5xl:grid-cols-[15rem_minmax(0,1fr)_20rem]")}>
        <aside className="hidden border-e border-rule bg-paper-2 @3xl:block">{nav}</aside>
        <main className={cn("flex min-h-0 min-w-0 flex-col bg-card", topic && "hidden @5xl:flex")}>
          <header className="flex items-center gap-3 border-b border-rule p-3">
            <Sheet open={menu} onOpenChange={setMenu}>
              <SheetTrigger asChild><IconButton className="@3xl:hidden" label="Rooms" icon={<MenuIcon />} /></SheetTrigger>
              <SheetContent side="left" className="p-0"><SheetTitle className="sr-only">Rooms</SheetTitle>{nav}</SheetContent>
            </Sheet>
            <div className="min-w-0 flex-1"><h1 className="truncate font-semibold">{room.person ? room.name : `# ${room.name}`}</h1><p className="truncate text-sm text-muted">{room.about}</p></div>
            {!room.person && <span className="hidden items-center gap-1 text-sm text-muted @xl:flex"><UsersIcon aria-hidden className="size-4" /> 5</span>}
            <SearchField aria-label="Search this room" placeholder="Search" value={query} onValueChange={setQuery} className="hidden w-44 @xl:flex" />
          </header>
          <div ref={end} className="min-h-0 flex-1 overflow-y-auto p-3">
            {shown.length ? <ul className="grid gap-2">{shown.map((m) => <Row key={m.id} m={m} onReact={(e, on) => react(m.id, e, on)} onThread={() => setThread(m.id)} />)}</ul>
              : <p className="grid h-full place-items-center p-8 text-center text-sm text-muted">{query ? "No message matches." : `This is the start of your chat with ${room.name}.`}</p>}
          </div>
          <Write key={at} label={room.person ? `Message ${room.name}` : `Message #${room.name}`} onSend={(t) => change((ms) => [...ms, mine(t)])} />
        </main>
        {topic && (
          <aside aria-label="Thread" className="flex min-h-0 flex-col border-s border-rule bg-card">
            <header className="flex items-center justify-between gap-2 border-b border-rule p-3"><h2 className="font-semibold">Thread</h2><IconButton label="Close thread" icon={<XIcon />} onClick={() => setThread(null)} /></header>
            <ul className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto p-3"><Row m={topic} small />{!!topic.replies?.length && <li aria-hidden className="mx-2 border-t border-rule" />}{topic.replies?.map((r) => <Row key={r.id} m={r} small />)}</ul>
            <Write key={topic.id} label="Reply in the thread" onSend={(t) => change((ms) => ms.map((m) => (m.id === topic.id ? { ...m, replies: [...(m.replies ?? []), mine(t)] } : m)))} />
          </aside>
        )}
      </div>
    </div>
  );
}
