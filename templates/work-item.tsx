"use client";

import * as React from "react";
import { PaperclipIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { CommentThread, type Comment } from "@/components/ui/comment-thread";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { FileList, type FileRow } from "@/components/ui/file-list";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Markdown } from "@/components/ui/markdown";
import { MultiSelect } from "@/components/ui/multi-select";
import { NativeSelect } from "@/components/ui/native-select";
import { TaskList, type Task } from "@/components/ui/task-list";

const people = ["Ines Okafor", "Tomas Reyes", "Priya Nair", "Marek Zielinski"];
const labels = ["Checkout", "Mobile", "Accessibility", "Regression"].map((l) => ({ value: l, label: l }));
const about = `People on small phones cannot reach the **Pay** button: the address form pushes it under the keyboard.

- Seen on screens under 360 px wide
- Started with the new address form
- Turning the phone sideways hides the total too`;

/** `hideNav` drops the page header when a host page already provides one. */
export default function WorkItemTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [title, setTitle] = React.useState("Pay button hides behind the keyboard");
  const [tasks, setTasks] = React.useState<Task[]>([
    { id: "1", title: "Reproduce on a small phone", done: true },
    { id: "2", title: "Keep the button above the keyboard", done: true },
    { id: "3", title: "Check landscape" },
    { id: "4", title: "Ask support to confirm with the reporter" },
  ]);
  const [files, setFiles] = React.useState<FileRow[]>([
    { id: "a", name: "keyboard-covers-button.png", size: 412_000, kind: "image" },
    { id: "b", name: "screen-recording.mp4", size: 8_400_000, kind: "video" },
  ]);
  const [comments, setComments] = React.useState<Comment[]>([
    { id: "c1", author: "Tomas Reyes", time: "Yesterday", dateTime: "2026-12-28T15:20", body: "Support has four tickets about this since Friday." },
    { id: "c2", author: "Priya Nair", time: "1 h ago", dateTime: "2026-12-29T09:40", body: "The fix is up for review. Landscape still needs a look." },
  ]);
  const [tags, setTags] = React.useState(["Checkout", "Mobile"]);
  const [due, setDue] = React.useState<Date | null>(new Date(2027, 0, 8, 17, 0));
  const picker = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  const field = (name: string, options: string[], start: string) => (
    <div className="grid gap-2">
      <label htmlFor={`${id}-${name}`} className="text-sm text-muted">{name}</label>
      <NativeSelect id={`${id}-${name}`} defaultValue={start} wrapperClassName="w-full">{options.map((o) => <option key={o}>{o}</option>)}</NativeSelect>
    </div>
  );
  return (
    <div className="@container min-h-full bg-paper text-ink">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 @3xl:px-8">
        {!hideNav && <header className="flex items-center gap-2 text-sm text-muted"><a href="#board" className="rounded-sm hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus">Web shop</a><span aria-hidden>/</span><span>WEB-312</span></header>}
        <main className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_288px] @4xl:gap-x-12">
          <h1 className="@4xl:col-span-2"><InlineEdit className="-ms-3 [&>span]:whitespace-normal text-2xl font-semibold tracking-tight" label="Title" value={title} onSave={setTitle} validate={(v) => (v.trim() ? undefined : "Give it a title.")} /></h1>
          <div className="grid min-w-0 content-start gap-8">
            <Markdown className="max-w-prose text-base">{about}</Markdown>
            <TaskList title="Steps" tasks={tasks} onTasksChange={setTasks} className="max-w-none" />
            <section aria-labelledby={`${id}-files`} className="grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 id={`${id}-files`} className="font-semibold">Files</h2>
                <input ref={picker} type="file" multiple hidden onChange={(e) => { const picked = [...(e.target.files ?? [])]; setFiles((s) => [...s, ...picked.map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size }))]); e.target.value = ""; }} />
                <Button size="sm" variant="secondary" onClick={() => picker.current?.click()}><PaperclipIcon /> Add file</Button>
              </div>
              <FileList files={files} onRemove={(f) => setFiles((s) => s.filter((x) => x.id !== f))} />
            </section>
            <section className="grid gap-4">
              <h2 className="font-semibold">Comments</h2>
              <CommentThread comments={comments} me={{ name: "Ines Okafor" }} onPost={(text) => setComments((s) => [...s, { id: crypto.randomUUID(), author: "Ines Okafor", time: "Now", dateTime: new Date().toISOString(), body: text }])} />
            </section>
          </div>
          <aside aria-label="Details" className="grid content-start self-start gap-4 rounded-card border border-card-border bg-card p-4 shadow-card @max-4xl:row-start-1 @xl:@max-4xl:grid-cols-2">
            {field("Status", ["To do", "In progress", "In review", "Done"], "In review")}
            {field("Priority", ["Low", "Medium", "High", "Urgent"], "High")}
            {field("Assignee", people, "Priya Nair")}
            <div className="grid gap-2"><span aria-hidden className="text-sm text-muted">Labels</span><MultiSelect aria-label="Labels" options={labels} value={tags} onValueChange={setTags} placeholder="Add labels" /></div>
            <div className="grid gap-2"><span aria-hidden className="text-sm text-muted">Due</span><DateTimePicker aria-label="Due" value={due} onValueChange={setDue} placeholder="No date" /></div>
          </aside>
        </main>
      </div>
    </div>
  );
}
