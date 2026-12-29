"use client";

import * as React from "react";
import { marked, type Token, type Tokens } from "marked";
import { CheckIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { CodeBlock } from "./code-block";
import { InlineCode } from "./inline-code";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export interface MarkdownProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The Markdown text. Tables, task lists and strikethrough work; HTML in it shows as plain text. */
  children: string;
  /** Set while the text is still arriving, so half-written bold, code and links do not flash their symbols. */
  streaming?: boolean;
  /** The heading level "#" becomes, so the text fits under your page's own headings. */
  headingLevel?: 1 | 2 | 3 | 4;
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", hellip: "…", mdash: "—", ndash: "–", rarr: "→", larr: "←", times: "×" };
const decode = (s: string) =>
  s.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (all, hex, dec, name) => {
    if (name) return NAMED[name] ?? all;
    const code = hex ? parseInt(hex, 16) : Number(dec);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

/** Only web, mail, phone and same-site addresses. Anything else, such as javascript:, returns undefined. */
export function safeUrl(url: string) {
  // Browsers ignore control characters and spaces inside a scheme, so drop them before looking.
  const bare = decode(url).replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(bare)?.[1].toLowerCase();
  return !scheme || ["http", "https", "mailto", "tel"].includes(scheme) ? bare : undefined;
}

/** Closes what the last line has opened, or holds back a link that is not finished. */
export function settle(text: string) {
  if ((text.match(/^\s*```/gm)?.length ?? 0) % 2) return text;
  const cut = text.lastIndexOf("\n") + 1;
  let line = text.slice(cut);
  line = line.replace(/!?\[([^\]]*)(?:\]\([^)]*)?$/, "$1");
  if ((line.match(/`/g)?.length ?? 0) % 2) return text.slice(0, cut) + (line.endsWith("`") ? line.slice(0, -1) : `${line}\``);
  for (const mark of ["**", "~~"]) {
    if ((line.split(mark).length - 1) % 2) line = line.endsWith(mark) ? line.slice(0, -mark.length) : `${line.replace(/[\s*~]+$/, "")}${mark}`;
  }
  return text.slice(0, cut) + line;
}

function inline(tokens: Token[] | undefined): React.ReactNode {
  return (tokens as Tokens.Generic[] | undefined)?.map((t, i) => {
    switch (t.type) {
      case "strong": return <strong key={i} className="font-semibold text-ink">{inline(t.tokens)}</strong>;
      case "em": return <em key={i}>{inline(t.tokens)}</em>;
      case "del": return <del key={i} className="text-muted">{inline(t.tokens)}</del>;
      case "codespan": return <InlineCode key={i}>{t.text}</InlineCode>;
      case "br": return <br key={i} />;
      case "checkbox": return null;
      case "link": {
        const href = safeUrl(t.href);
        if (!href) return <React.Fragment key={i}>{inline(t.tokens)}</React.Fragment>;
        const away = /^https?:/i.test(href);
        return (
          <a key={i} href={href} title={t.title ?? undefined} {...(away && { target: "_blank", rel: "noopener noreferrer nofollow" })} className="rounded-sm font-medium text-accent-wash-ink underline decoration-current/40 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-focus">
            {inline(t.tokens)}
          </a>
        );
      }
      case "image": {
        const src = safeUrl(t.href);
        return src ? <img key={i} src={src} alt={decode(t.text)} loading="lazy" className="max-w-full rounded-card" /> : <React.Fragment key={i}>{decode(t.text)}</React.Fragment>;
      }
      case "html": return /^<br\s*\/?>$/i.test(t.raw.trim()) ? <br key={i} /> : <React.Fragment key={i}>{t.raw}</React.Fragment>;
      default: return <React.Fragment key={i}>{t.tokens ? inline(t.tokens) : decode(t.text ?? t.raw)}</React.Fragment>;
    }
  });
}

function List({ list, level }: { list: Tokens.List; level: number }) {
  const Tag = list.ordered ? "ol" : "ul";
  const tasks = list.items.some((i) => i.task);
  return (
    <Tag start={list.ordered && list.start !== "" && list.start !== 1 ? list.start : undefined} className={cn("grid gap-1", tasks ? "" : list.ordered ? "list-decimal pl-6 marker:tabular-nums marker:text-muted" : "list-disc pl-6 marker:text-muted")}>
      {list.items.map((item, i) => {
        const body = item.tokens.map((t, k) => (t.type === "text" ? <React.Fragment key={k}>{inline((t as Tokens.Text).tokens ?? [t])}</React.Fragment> : <Block key={k} token={t} level={level} />));
        if (!item.task) return <li key={i} className="[&>*+*]:mt-1">{body}</li>;
        return (
          <li key={i} className="flex gap-2">
            <span role="img" aria-label={item.checked ? "Done" : "Not done"} className={cn("mt-1 grid size-4 shrink-0 place-items-center rounded-[calc(4px*var(--radius-factor))] border", item.checked ? "border-transparent bg-accent text-accent-ink" : "border-[color:var(--field-edge)]")}>
              {item.checked && <CheckIcon className="size-3" strokeWidth={3.5} />}
            </span>
            <div className="min-w-0">{body}</div>
          </li>
        );
      })}
    </Tag>
  );
}

const sizes = ["text-xl", "text-lg", "text-base", "text-sm", "text-sm", "text-sm"];

// A finished block keeps the same source, so while a reply streams in only the last one draws again.
const Block = React.memo(function Block({ token, level }: { token: Token; level: number }): React.ReactNode {
  const t = token as Tokens.Generic;
  switch (t.type) {
    case "space": case "def": case "checkbox": return null;
    case "heading": {
      const Tag = `h${Math.min(6, t.depth + level - 1)}` as "h2";
      return <Tag className={cn("mt-2 font-semibold leading-snug text-ink first:mt-0", sizes[t.depth - 1])}>{inline(t.tokens)}</Tag>;
    }
    case "code": return <CodeBlock code={t.text} filename={t.lang || undefined} syntax={!t.lang || /^(js|jsx|ts|tsx|javascript|typescript|json)\b/i.test(t.lang)} />;
    case "blockquote": return <blockquote className="grid gap-3 border-l-2 border-rule-2 pl-4 text-muted">{(t.tokens ?? []).map((c, i) => <Block key={i} token={c} level={level} />)}</blockquote>;
    case "list": return <List list={t as Tokens.List} level={level} />;
    case "hr": return <hr className="my-2 border-rule" />;
    case "table": {
      const table = t as Tokens.Table;
      const side = (i: number) => (table.align[i] === "right" ? "text-right" : table.align[i] === "center" ? "text-center" : "");
      return (
        <Table>
          <TableHeader><TableRow className="hover:bg-transparent">{table.header.map((c, i) => <TableHead key={i} className={side(i)}>{inline(c.tokens)}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{table.rows.map((r, i) => <TableRow key={i}>{r.map((c, k) => <TableCell key={k} className={cn("font-normal", side(k))}>{inline(c.tokens)}</TableCell>)}</TableRow>)}</TableBody>
        </Table>
      );
    }
    case "html": return <p className="whitespace-pre-wrap">{t.raw.trim()}</p>;
    default: return <p>{inline(t.tokens ?? [t])}</p>;
  }
}, (a, b) => a.token.raw === b.token.raw && a.token.type === b.token.type && a.level === b.level);

/** Markdown drawn with PlankUI's own parts. Made for AI replies: it can draw text that is still arriving, and never runs HTML from it. */
export function Markdown({ children, streaming, headingLevel = 2, className, ...props }: MarkdownProps) {
  const tokens = React.useMemo(() => marked.lexer(streaming ? settle(children) : children, { gfm: true }), [children, streaming]);
  return (
    <div {...props} className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 text-sm leading-relaxed text-ink-2 [overflow-wrap:anywhere]", className)}>
      {tokens.map((t, i) => <Block key={i} token={t} level={headingLevel} />)}
    </div>
  );
}
