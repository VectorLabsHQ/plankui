"use client";

import * as React from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { TableKit } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";
import { BoldIcon, CodeIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, QuoteIcon, RedoIcon, StrikethroughIcon, TableIcon, TrashIcon, UnderlineIcon, UndoIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Toolbar } from "./toolbar";

export interface RichTextEditorProps {
  /** Starting content, as HTML. */
  defaultValue?: string;
  /** Called with the content as HTML on every change, or "" when it is empty. Clean it on your server before you show it to others. */
  onValueChange?: (html: string) => void;
  /** Name of the editor for screen readers. */
  label: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const tool = "grid size-8 place-items-center rounded-sm text-ink-2 hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-accent-wash aria-pressed:text-accent-wash-ink [&_svg]:size-4";

// The writing itself: Tiptap makes plain tags, so they are dressed from here.
const prose = [
  "[&_.tiptap]:grid [&_.tiptap]:min-h-40 [&_.tiptap]:content-start [&_.tiptap]:gap-3 [&_.tiptap]:p-4 [&_.tiptap]:outline-none [&_.tiptap]:text-sm [&_.tiptap]:leading-relaxed",
  "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:leading-snug [&_h3]:text-base [&_h3]:font-semibold",
  "[&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:marker:text-muted",
  "[&_blockquote]:border-s-2 [&_blockquote]:border-rule-2 [&_blockquote]:ps-4 [&_blockquote]:text-muted",
  "[&_a]:text-accent-wash-ink [&_a]:underline [&_a]:underline-offset-4",
  "[&_:not(pre)>code]:rounded-sm [&_:not(pre)>code]:bg-paper-3 [&_:not(pre)>code]:px-1 [&_code]:font-mono [&_pre]:overflow-x-auto [&_pre]:rounded-input [&_pre]:bg-paper-3 [&_pre]:p-3",
  "[&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_td]:relative [&_td]:border [&_td]:border-rule-2 [&_td]:p-2 [&_td]:align-top [&_th]:relative [&_th]:border [&_th]:border-rule-2 [&_th]:bg-paper-3 [&_th]:p-2 [&_th]:text-start [&_th]:font-semibold",
  "[&_.selectedCell]:bg-accent-wash",
].join(" ");

/** Adds https:// to a bare address, and refuses anything that is not a web, mail or phone link. */
export function linkUrl(text: string) {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(t)) return t;
  if (/^[^@/:]+@[^@/:]+\.[^@/:]+$/.test(t)) return `mailto:${t}`;
  return /^[a-z][a-z\d+.-]*:(?!\d)/i.test(t) || !t.includes(".") ? null : `https://${t}`;
}

function LinkTool({ editor, active }: { editor: Editor; active: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [url, setUrl] = React.useState("");
  const [bad, setBad] = React.useState(false);
  const id = React.useId();
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    // The popover sits inside your page's form in React's tree.
    e.stopPropagation();
    const href = linkUrl(url);
    if (!href) return setBad(true);
    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !active) chain.insertContent({ type: "text", text: url.trim(), marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) { setUrl(editor.getAttributes("link").href ?? ""); setBad(false); } }}>
      <PopoverTrigger type="button" aria-label="Link" aria-pressed={active} className={tool}><LinkIcon /></PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] p-3">
        <form onSubmit={save} className="grid gap-2">
          <label htmlFor={id} className="text-sm font-medium">Link address</label>
          <Input id={id} autoFocus value={url} onChange={(e) => { setUrl(e.target.value); setBad(false); }} placeholder="halyard.dev/guide" aria-invalid={bad || undefined} aria-describedby={bad ? `${id}-e` : undefined} />
          {bad && <p id={`${id}-e`} role="alert" className="text-sm text-danger-wash-ink">Enter a web, email or phone link.</p>}
          <div className="flex justify-end gap-2">
            {active && <Button type="button" size="sm" variant="ghost" onClick={() => { editor.chain().focus().extendMarkRange("link").unsetLink().run(); setOpen(false); }}>Remove</Button>}
            <Button type="submit" size="sm">Save link</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

/** A text editor with headings, lists, quotes, code, links and tables. Built on Tiptap; shortcuts such as ⌘B and "- " for a list work. */
export function RichTextEditor({ defaultValue = "", onValueChange, label, placeholder, disabled, className }: RichTextEditorProps) {
  const change = React.useRef(onValueChange);
  React.useEffect(() => { change.current = onValueChange; });
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }), TableKit.configure({ table: { resizable: false } })],
    content: defaultValue,
    editable: !disabled,
    // Drawn after mount, so the server and the browser agree.
    immediatelyRender: false,
    editorProps: { attributes: { role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor }) => change.current?.(editor.isEmpty ? "" : editor.getHTML()),
  });
  React.useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);
  if (!editor) return <div aria-hidden className={cn("min-h-[216px] w-full rounded-card border border-field-border bg-field", className)} />;
  return <Loaded editor={editor} placeholder={placeholder} disabled={disabled} className={className} />;
}

// Separate, so its state starts from a ready editor.
function Loaded({ editor, placeholder, disabled, className }: { editor: Editor } & Pick<RichTextEditorProps, "placeholder" | "disabled" | "className">) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 }) ? "2" : e.isActive("heading", { level: 3 }) ? "3" : "p",
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), strike: e.isActive("strike"), code: e.isActive("code"),
      bullet: e.isActive("bulletList"), ordered: e.isActive("orderedList"), quote: e.isActive("blockquote"), link: e.isActive("link"), table: e.isActive("table"),
      undo: e.can().undo(), redo: e.can().redo(), empty: e.isEmpty,
    }),
  });
  const run = () => editor.chain().focus();
  const button = (name: string, on: boolean | undefined, icon: React.ReactNode, act: () => void, off = false) => (
    <button key={name} type="button" aria-label={name} title={name} aria-pressed={on} disabled={off} onClick={act} className={tool}>{icon}</button>
  );
  const small = "h-7 rounded-sm px-2 text-sm font-medium text-ink-2 hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus";

  return (
    <div className={cn("vx-glass w-full min-w-0 overflow-hidden rounded-card border border-field-border bg-field text-ink shadow-field focus-within:field-focus", disabled && "opacity-60", className)}>
      {!disabled && (
        <div className="grid border-b border-rule">
          <Toolbar label="Formatting" className="flex rounded-none border-0 bg-transparent">
            <NativeSelect size="sm" aria-label="Text style" value={s.block} onChange={(e) => { const v = e.target.value; if (v === "p") run().setParagraph().run(); else run().setHeading({ level: Number(v) as 2 | 3 }).run(); }} wrapperClassName="me-1 w-32" className="border-transparent bg-transparent shadow-none">
              <option value="p">Paragraph</option>
              <option value="2">Heading</option>
              <option value="3">Subheading</option>
            </NativeSelect>
            {button("Bold", s.bold, <BoldIcon />, () => run().toggleBold().run())}
            {button("Italic", s.italic, <ItalicIcon />, () => run().toggleItalic().run())}
            {button("Underline", s.underline, <UnderlineIcon />, () => run().toggleUnderline().run())}
            {button("Strikethrough", s.strike, <StrikethroughIcon />, () => run().toggleStrike().run())}
            {button("Code", s.code, <CodeIcon />, () => run().toggleCode().run())}
            <LinkTool editor={editor} active={s.link} />
            <span aria-hidden className="mx-1 h-5 w-px bg-rule-2" />
            {button("Bulleted list", s.bullet, <ListIcon />, () => run().toggleBulletList().run())}
            {button("Numbered list", s.ordered, <ListOrderedIcon />, () => run().toggleOrderedList().run())}
            {button("Quote", s.quote, <QuoteIcon />, () => run().toggleBlockquote().run())}
            {button("Insert table", undefined, <TableIcon />, () => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), s.table)}
            <span aria-hidden className="mx-1 h-5 w-px bg-rule-2" />
            {button("Undo", undefined, <UndoIcon />, () => run().undo().run(), !s.undo)}
            {button("Redo", undefined, <RedoIcon />, () => run().redo().run(), !s.redo)}
          </Toolbar>
          {s.table && (
            <div role="group" aria-label="Table" className="flex flex-wrap items-center gap-1 border-t border-rule p-1">
              <button type="button" className={small} onClick={() => run().addRowAfter().run()}>Add row</button>
              <button type="button" className={small} onClick={() => run().addColumnAfter().run()}>Add column</button>
              <button type="button" className={small} onClick={() => run().deleteRow().run()}>Delete row</button>
              <button type="button" className={small} onClick={() => run().deleteColumn().run()}>Delete column</button>
              <button type="button" className={cn(small, "ms-auto inline-flex items-center gap-1 text-danger-wash-ink hover:bg-danger-wash hover:text-danger-wash-ink")} onClick={() => run().deleteTable().run()}><TrashIcon className="size-4" /> Delete table</button>
            </div>
          )}
        </div>
      )}
      <div className="relative">
        {s.empty && placeholder && <p aria-hidden className="pointer-events-none absolute start-4 top-4 text-sm leading-relaxed text-muted">{placeholder}</p>}
        <EditorContent editor={editor} className={prose} />
      </div>
    </div>
  );
}
