import { cn } from "@/lib/cn";

/** Splits text into pieces, with the matches marked. Capital letters and accents make no difference: "cafe" finds "Café". */
export function findMatches(text: string, query: string | string[]) {
  // Letter by letter, so each plain letter still knows its place in the real text.
  const plain: string[] = [];
  const from: number[] = [];
  let i = 0;
  for (const ch of text) {
    for (const p of ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()) { plain.push(p); from.push(i); }
    i += ch.length;
  }
  from.push(text.length);
  const hay = plain.join("");
  const flat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const hits: [number, number][] = [];
  for (const word of [query].flat().map(flat).filter(Boolean)) {
    for (let at = hay.indexOf(word); at >= 0; at = hay.indexOf(word, at + word.length)) hits.push([from[at], from[at + word.length]]);
  }
  hits.sort((a, b) => a[0] - b[0]);
  const out: { text: string; match: boolean }[] = [];
  let done = 0;
  for (const [a, b] of hits) {
    if (b <= done) continue;
    const start = Math.max(a, done);
    if (start > done) out.push({ text: text.slice(done, start), match: false });
    // Two matches that touch or overlap read as one.
    if (out.at(-1)?.match) out.at(-1)!.text += text.slice(start, b); else out.push({ text: text.slice(start, b), match: true });
    done = b;
  }
  if (done < text.length) out.push({ text: text.slice(done), match: false });
  return out;
}

export interface HighlightProps {
  children: string;
  /** The word or words to mark. */
  query: string | string[];
  /** For the marked parts. */
  markClassName?: string;
}

/** Marks the words someone searched for inside a piece of text. */
export function Highlight({ children, query, markClassName }: HighlightProps) {
  return findMatches(children, query).map((p, i) => (p.match ? <mark key={i} className={cn("rounded-sm bg-accent-wash font-medium text-accent-wash-ink", markClassName)}>{p.text}</mark> : p.text));
}
