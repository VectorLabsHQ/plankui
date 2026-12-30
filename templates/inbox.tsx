"use client";

import { useState } from "react";
import { ArchiveIcon, ArrowLeftIcon, InboxIcon, ReplyIcon, StarIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";

interface Mail { id: number; from: string; subject: string; body: string[]; time: string; unread: boolean; starred: boolean; label?: "Billing" | "Bug" | "Feedback" }
const seed: Mail[] = [
  { id: 1, from: "Ana Kovač", subject: "Invoice for November is wrong", time: "09:42", unread: true, starred: false, label: "Billing", body: ["Hi, our November invoice shows 9 seats but we only have 7 people on the team.", "Could you check and send a corrected one? Our finance team closes the month on Friday."] },
  { id: 2, from: "Leo Duarte", subject: "Webhook fires twice on resolve", time: "08:15", unread: true, starred: true, label: "Bug", body: ["When we resolve an incident from the API, the incident.resolved webhook arrives twice, about a second apart.", "It started on Tuesday. Happy to share request ids if that helps."] },
  { id: 3, from: "Priya Shah", subject: "Loving the new on-call rotas", time: "Yesterday", unread: false, starred: false, label: "Feedback", body: ["Just wanted to say the rota view saved us a spreadsheet.", "One wish: let us swap a single shift without editing the whole week."] },
  { id: 4, from: "Tom Berg", subject: "Can we get a private status page?", time: "Monday", unread: false, starred: false, body: ["We have an internal tool that only staff should see the status of.", "Is that part of the Team plan, or do we need Scale?"] },
];
const tone = { Billing: "warning", Bug: "danger", Feedback: "success" } as const;
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");

/** `hideNav` drops the page header when a host page already provides one. */
export default function InboxTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [mails, setMails] = useState(seed);
  const [openId, setOpenId] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [show, setShow] = useState("all");
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState<number | null>(null);

  const shown = mails.filter((m) => (show === "all" || (show === "unread" ? m.unread : m.starred)) && `${m.from} ${m.subject}`.toLowerCase().includes(q.toLowerCase()));
  const open = mails.find((m) => m.id === openId);
  const patch = (id: number, p: Partial<Mail>) => setMails((all) => all.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const pick = (id: number) => { setOpenId(id); setReply(""); setSent(null); patch(id, { unread: false }); };
  const archive = (id: number) => { setMails((all) => all.filter((m) => m.id !== id)); setOpenId(null); };
  // The template sends nothing; post `reply` to your own endpoint here.
  const send = () => { if (reply.trim() && open) { setSent(open.id); setReply(""); } };

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-6xl gap-4 p-4 @xl:p-6">
        {!hideNav && (
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl">Inbox</h2>
            <p className="text-sm text-muted">{mails.filter((m) => m.unread).length} unread of {mails.length}</p>
          </header>
        )}
        <div className="grid gap-4 @4xl:grid-cols-[360px_minmax(0,1fr)]">
          <section aria-label="Messages" className={cn("grid content-start gap-3", open && "hidden @4xl:grid")}>
            <SearchField value={q} onValueChange={setQ} placeholder="Search messages" aria-label="Search messages" />
            <Segmented size="sm" aria-label="Show" value={show} onValueChange={setShow} options={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }, { value: "starred", label: "Starred" }]} className="w-fit" />
            {shown.length === 0 ? (
              <EmptyState icon={<InboxIcon />} title="Nothing here" description={q ? `No message matches “${q}”.` : show === "all" ? "You have answered everything." : `No ${show} messages.`} action={(q || show !== "all") && <Button variant="secondary" size="sm" onClick={() => { setQ(""); setShow("all"); }}>Show all messages</Button>} className="py-10" />
            ) : (
              <ul className="vx-glass grid divide-y divide-rule overflow-hidden rounded-panel border border-card-border bg-card shadow-card">
                {shown.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => pick(m.id)}
                      aria-current={openId === m.id ? "true" : undefined}
                      className="flex w-full items-start gap-3 px-4 py-3 text-start hover:bg-paper-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current]:bg-accent-wash/50"
                    >
                      <Avatar size="sm" fallback={initials(m.from)} />
                      <span className="grid min-w-0 flex-1 gap-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={cn("truncate text-sm", m.unread ? "font-semibold" : "text-ink-2")}>{m.from}</span>
                          <span className="shrink-0 text-xs text-muted">{m.time}</span>
                        </span>
                        <span className={cn("truncate text-sm", m.unread ? "font-medium" : "text-muted")}>{m.subject}</span>
                        <span className="mt-1 flex items-center gap-2">
                          {m.unread && <Badge variant="accent">Unread</Badge>}
                          {m.label && <Badge variant={tone[m.label]}>{m.label}</Badge>}
                          {m.starred && <StarIcon aria-label="Starred" className="size-3.5 text-warning" />}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Message" className={cn("min-w-0", !open && "hidden @4xl:block")}>
            {!open ? (
              <EmptyState icon={<InboxIcon />} title="Pick a message" description="It opens here, with a reply box under it." className="h-full py-16" />
            ) : (
              <article className="vx-glass grid gap-6 rounded-panel border border-card-border bg-card p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setOpenId(null)} className="@4xl:hidden"><ArrowLeftIcon className="rtl:rotate-180" /> Inbox</Button>
                  <div className="ms-auto flex items-center gap-1">
                    <IconButton size="icon-sm" label={open.starred ? "Remove star" : "Star"} aria-pressed={open.starred} icon={<StarIcon className={cn(open.starred && "text-warning")} />} onClick={() => patch(open.id, { starred: !open.starred })} />
                    <IconButton size="icon-sm" label="Archive" icon={<ArchiveIcon />} onClick={() => archive(open.id)} />
                  </div>
                </div>
                <header className="flex items-start gap-3">
                  <Avatar fallback={initials(open.from)} />
                  <div className="grid min-w-0 gap-1">
                    <h3 className="text-lg font-semibold leading-snug">{open.subject}</h3>
                    <p className="text-sm text-muted">{open.from}, {open.time}</p>
                  </div>
                </header>
                <div className="grid max-w-prose gap-3 text-ink-2">{open.body.map((p) => <p key={p}>{p}</p>)}</div>
                {sent === open.id ? (
                  <p role="status" className="rounded-input bg-success-wash px-3 py-3 text-sm text-success-wash-ink">Reply sent to {open.from}.</p>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); send(); }} className="grid gap-2 border-t border-rule pt-4">
                    <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Reply to ${open.from.split(" ")[0]}`} aria-label={`Reply to ${open.from}`} />
                    <Button type="submit" size="sm" disabled={!reply.trim()} className="justify-self-end"><ReplyIcon /> Send reply</Button>
                  </form>
                )}
              </article>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
