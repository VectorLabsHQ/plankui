"use client";

import * as React from "react";
import { SearchIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface EmojiGroup {
  name: string;
  /** Emoji and the words people find it by. The first word is its name. */
  items: [emoji: string, words: string][];
}

/** A starting set. Pass your own `groups` for more, or for other languages. */
export const emojiGroups: EmojiGroup[] = [
  { name: "Smileys", items: [
    ["😀", "grin happy smile"], ["😄", "laugh happy smile"], ["😁", "beam happy teeth"], ["😅", "relief sweat phew"], ["😂", "joy tears laugh funny"], ["🙂", "smile slight"], ["😉", "wink"], ["😊", "blush warm smile"], // taste-skill-ignore
    ["😍", "love heart eyes"], ["😘", "kiss"], ["😋", "yum tasty food"], ["😎", "cool sunglasses"], ["🤩", "star struck wow"], ["🥳", "party celebrate birthday"], ["🤔", "thinking hmm"], ["🤨", "doubt eyebrow"], // taste-skill-ignore
    ["😐", "neutral meh"], ["🙄", "eyeroll"], ["😬", "grimace awkward"], ["😌", "calm relieved"], ["😴", "sleep tired"], ["🤒", "ill sick thermometer"], ["🤯", "mind blown"], ["😕", "confused"], // taste-skill-ignore
    ["😟", "worried"], ["😮", "surprised wow"], ["😢", "cry sad tear"], ["😭", "sob cry"], ["😤", "frustrated huff"], ["😡", "angry mad"], ["🥺", "pleading please"], ["🫠", "melting"], // taste-skill-ignore
  ] },
  { name: "People", items: [
    ["👍", "thumbs-up yes good like ok"], ["👎", "thumbs-down no bad dislike"], ["👏", "clap applause well done"], ["🙌", "raised hands hooray"], ["🙏", "thanks please pray"], ["👋", "wave hello bye"], ["🤝", "handshake deal agree"], ["💪", "strong muscle"], // taste-skill-ignore
    ["👌", "okay perfect"], ["✌️", "peace victory"], ["🤞", "fingers crossed luck"], ["👀", "eyes look watching"], ["🫶", "heart hands love"], ["🤷", "shrug unsure"], ["🤦", "facepalm"], ["🙋", "hand raised question me"], // taste-skill-ignore
    ["👩‍💻", "developer computer work"], ["🧑‍🎨", "artist designer"], ["🧑‍🍳", "cook chef"], ["🏃", "run hurry"], ["🧘", "meditate calm yoga"], ["👶", "baby"], ["👨‍👩‍👧", "family"], ["🫡", "salute yes"], // taste-skill-ignore
  ] },
  { name: "Nature", items: [
    ["🐶", "dog puppy pet"], ["🐱", "cat pet"], ["🐻", "bear"], ["🦊", "fox"], ["🐼", "panda"], ["🐸", "frog"], ["🐢", "turtle slow"], ["🐝", "bee busy"], // taste-skill-ignore
    ["🦋", "butterfly"], ["🐙", "octopus"], ["🌱", "seedling grow plant"], ["🌳", "tree"], ["🌵", "cactus"], ["🌸", "blossom flower spring"], ["🌻", "sunflower"], ["🍂", "leaves autumn fall"], // taste-skill-ignore
    ["☀️", "sun sunny weather"], ["🌧️", "rain weather"], ["❄️", "snow cold winter"], ["⚡", "lightning fast energy"], ["🔥", "fire hot great"], ["🌈", "rainbow"], ["🌙", "moon night"], ["🌍", "earth world globe"], // taste-skill-ignore
  ] },
  { name: "Food", items: [
    ["☕", "coffee drink break"], ["🍵", "tea drink"], ["🍺", "beer drink"], ["🍷", "wine drink"], ["🥂", "cheers toast drink"], ["🍕", "pizza"], ["🍔", "burger"], ["🌮", "taco"], // taste-skill-ignore
    ["🍜", "noodles soup ramen"], ["🍣", "sushi"], ["🥗", "salad"], ["🥐", "croissant breakfast"], ["🍞", "bread"], ["🧀", "cheese"], ["🍎", "apple fruit"], ["🍌", "banana fruit"], // taste-skill-ignore
    ["🍓", "strawberry fruit"], ["🥑", "avocado"], ["🍰", "cake"], ["🎂", "birthday cake"], ["🍪", "cookie biscuit"], ["🍫", "chocolate"], ["🍿", "popcorn film"], ["🍦", "ice cream"], // taste-skill-ignore
  ] },
  { name: "Activities", items: [
    ["🎉", "party celebrate launch hooray"], ["🎁", "gift present"], ["🎈", "balloon"], ["🏆", "trophy win"], ["🥇", "gold medal first"], ["⚽", "football soccer"], ["🏀", "basketball"], ["🎾", "tennis"], // taste-skill-ignore
    ["🚴", "cycling bike"], ["🏊", "swim"], ["🎮", "game controller"], ["🎲", "dice game"], ["🎨", "art paint design"], ["🎵", "music note"], ["🎸", "guitar"], ["🎬", "film movie"], // taste-skill-ignore
    ["✈️", "plane travel flight"], ["🚗", "car drive"], ["🚆", "train"], ["🚢", "ship boat deliver"], ["🏠", "home house"], ["🏖️", "beach holiday"], ["🏔️", "mountain"], ["🗺️", "map"], // taste-skill-ignore
  ] },
  { name: "Symbols", items: [
    ["❤️", "heart love red"], ["🧡", "orange heart"], ["💛", "yellow heart"], ["💚", "green heart"], ["💙", "blue heart"], ["💔", "broken heart"], ["💯", "hundred perfect"], ["✨", "sparkles new shine"], // taste-skill-ignore
    ["⭐", "star favourite"], ["✅", "check done yes"], ["❌", "cross no wrong"], ["⚠️", "warning careful"], ["❓", "question"], ["❗", "important exclamation"], ["🚀", "rocket launch ship"], ["💡", "idea bulb"], // taste-skill-ignore
    ["🐛", "bug"], ["🔧", "wrench fix"], ["🔒", "lock secure"], ["🔑", "key"], ["📌", "pin"], ["📎", "paperclip attach"], ["📅", "calendar date"], ["⏰", "alarm clock time"], // taste-skill-ignore
    ["📈", "chart up growth"], ["📉", "chart down"], ["💰", "money"], ["💬", "speech chat comment"], ["📣", "megaphone announce"], ["🔔", "bell notification"], ["🔗", "link"], ["♻️", "recycle"], // taste-skill-ignore
  ] },
];

export interface EmojiPickerProps {
  onPick: (emoji: string) => void;
  groups?: EmojiGroup[];
  /** Where recent picks are kept in this browser. Pass null to keep none. */
  storageKey?: string | null;
  className?: string;
}

const COLUMNS = 8;
const nameOf = (words: string) => words.split(" ")[0].replace("-", " ");

/** Emoji by group, with search and the last ones people used. Put it in a Popover beside a message box. */
export function EmojiPicker({ onPick, groups = emojiGroups, storageKey = "plank-emoji", className }: EmojiPickerProps) {
  const [q, setQ] = React.useState("");
  const [recent, setRecent] = React.useState<string[]>([]);
  const [hint, setHint] = React.useState("");
  const id = React.useId();
  const body = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!storageKey) return;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(saved)) setRecent(saved.filter((x) => typeof x === "string").slice(0, COLUMNS));
    } catch { /* storage is off, or holds something else */ }
  }, [storageKey]);

  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = groups.flatMap((g) => g.items);
  const hits = all.filter(([, w]) => words.every((x) => w.includes(x)));
  const shown: EmojiGroup[] = words.length
    ? [{ name: hits.length ? "Results" : "", items: hits }]
    : [...(recent.length ? [{ name: "Recent", items: recent.flatMap((e) => all.filter(([x]) => x === e)) }] : []), ...groups];

  const pick = (emoji: string) => {
    onPick(emoji);
    const next = [emoji, ...recent.filter((e) => e !== emoji)].slice(0, COLUMNS);
    try { if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* storage is off */ }
    // Recent moves on the next opening, so emoji do not jump under the pointer.
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const cells = [...body.current!.querySelectorAll<HTMLButtonElement>("[data-emoji]")];
    const at = cells.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) { if (e.key === "ArrowDown") { e.preventDefault(); cells[0]?.focus(); } else if (e.key === "Enter" && words.length && hits[0]) { e.preventDefault(); pick(hits[0][0]); } return; }
    // Rows differ in length between groups, so up and down go by place on screen.
    const row = (dir: 1 | -1) => {
      const from = cells[at].getBoundingClientRect();
      const other = cells.filter((x) => (x.getBoundingClientRect().top - from.top) * dir > 4);
      const top = Math.min(...other.map((x) => Math.abs(x.getBoundingClientRect().top - from.top)));
      return other.filter((x) => Math.abs(Math.abs(x.getBoundingClientRect().top - from.top) - top) < 4).sort((a, b) => Math.abs(a.getBoundingClientRect().left - from.left) - Math.abs(b.getBoundingClientRect().left - from.left))[0];
    };
    const flip = getComputedStyle(cells[at]).direction === "rtl" ? -1 : 1;
    const to = { ArrowRight: cells[at + flip], ArrowLeft: cells[at - flip], ArrowDown: row(1), ArrowUp: row(-1) ?? document.getElementById(`${id}-q`), Home: cells[0], End: cells.at(-1) }[e.key];
    if (!to) return;
    e.preventDefault();
    to.focus();
  };

  return (
    <div onKeyDown={onKeyDown} className={cn("grid w-80 max-w-full gap-3", className)}>
      <div className="flex items-center gap-2 border-b border-rule pb-2">
        <SearchIcon aria-hidden className="size-4 shrink-0 text-muted" />
        <input id={`${id}-q`} type="search" aria-label="Search emoji" placeholder="Search emoji" value={q} onChange={(e) => setQ(e.target.value)} className="h-8 min-w-0 flex-1 appearance-none bg-transparent text-sm outline-none focus-visible:outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
      </div>
      <div ref={body} className="relative -mx-1 grid h-64 content-start gap-4 overflow-y-auto overscroll-contain px-1">
        {shown.map((g) => (
          <section key={g.name} aria-label={g.name || "Results"} className="grid gap-1">
            {g.name && <p aria-hidden className="text-xs font-medium text-muted">{g.name}</p>}
            <div className="grid grid-cols-8">
              {g.items.map(([emoji, w]) => (
                <button
                  key={emoji}
                  type="button"
                  data-emoji
                  aria-label={nameOf(w)}
                  onClick={() => pick(emoji)}
                  onMouseEnter={() => setHint(nameOf(w))}
                  onFocus={() => setHint(nameOf(w))}
                  className="grid aspect-square place-items-center rounded-sm text-xl leading-none hover:bg-paper-3 focus-visible:bg-paper-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </section>
        ))}
        {words.length > 0 && hits.length === 0 && <p role="status" className="py-8 text-center text-sm text-muted">No emoji for “{q.trim()}”.</p>}
      </div>
      <p aria-hidden className="h-4 text-xs capitalize text-muted">{hint}</p>
    </div>
  );
}
