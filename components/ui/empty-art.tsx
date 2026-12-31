import * as React from "react";
import { cn } from "@/lib/cn";

export type EmptyArtName = "inbox" | "search" | "files" | "people" | "chart" | "calendar" | "offline" | "done";

// Every drawing sits on the same 160 by 120 sheet and uses the theme's own colours, so it follows light, dark and your accent.
const sheet = "fill-card stroke-rule-2";
const line = "stroke-rule-2";
const soft = "fill-accent-wash stroke-none";
const mark = "fill-none stroke-accent";

const art: Record<EmptyArtName, React.ReactNode> = {
  inbox: <><path className={sheet} d="M38 58 50 32a6 6 0 0 1 5-3h50a6 6 0 0 1 5 3l12 26v28a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8Z" /><path className={soft} d="M39 60h24a4 4 0 0 1 4 3 13 13 0 0 0 26 0 4 4 0 0 1 4-3h24v26a7 7 0 0 1-7 7H46a7 7 0 0 1-7-7Z" /><path className={mark} d="M38 59h25a4 4 0 0 1 4 4 13 13 0 0 0 26 0 4 4 0 0 1 4-4h25" /><path className={line} d="M62 41h36M58 49h44" /></>,
  search: <><rect className={sheet} x="34" y="24" width="68" height="76" rx="8" /><path className={line} d="M46 40h34M46 52h20M46 64h14M46 76h18" /><circle className={soft} cx="96" cy="68" r="21" /><circle className={mark} cx="96" cy="68" r="21" /><path className={mark} d="m112 84 14 14" /><path className={mark} d="M89 62l14 12M103 62 89 74" opacity=".6" /></>,
  files: <><path className={sheet} d="M50 22h40l18 18v44H50Z" /><path className={line} d="M90 22v18h18M62 48h34M62 58h26" /><path className={soft} d="M34 62a6 6 0 0 1 6-6h22l8 9h50a6 6 0 0 1 6 6v23a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6Z" /><path className={mark} d="M34 62a6 6 0 0 1 6-6h22l8 9h50a6 6 0 0 1 6 6v23a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6Z" /></>,
  people: <><circle className={sheet} cx="50" cy="52" r="11" /><path className={sheet} d="M30 90a20 20 0 0 1 40 0Z" /><circle className={sheet} cx="110" cy="52" r="11" /><path className={sheet} d="M90 90a20 20 0 0 1 40 0Z" /><circle className={soft} cx="80" cy="46" r="15" /><path className={soft} d="M52 98a28 28 0 0 1 56 0Z" /><circle className={mark} cx="80" cy="46" r="15" strokeDasharray="5 5" /><path className={mark} d="M52 98a28 28 0 0 1 56 0Z" strokeDasharray="5 5" /></>,
  chart: <><rect className={sheet} x="28" y="22" width="104" height="76" rx="8" /><path className={line} d="M40 84h80M40 66h80M40 48h80" strokeDasharray="3 5" /><rect className={soft} x="46" y="68" width="12" height="16" rx="3" /><rect className={soft} x="66" y="58" width="12" height="26" rx="3" /><rect className={soft} x="86" y="64" width="12" height="20" rx="3" /><path className={mark} d="m44 60 22-14 20 8 30-20" /><circle className="fill-card stroke-accent" cx="116" cy="34" r="4" /></>,
  calendar: <><rect className={sheet} x="38" y="28" width="84" height="70" rx="8" /><path className={soft} d="M39 36a7 7 0 0 1 7-7h68a7 7 0 0 1 7 7v10H39Z" /><path className={mark} d="M56 22v12M104 22v12M38 46h84" /><path className={line} d="M52 60h8M76 60h8M100 60h8M52 72h8M100 72h8M52 84h8M76 84h8" /><circle className={mark} cx="80" cy="72" r="8" /></>,
  offline: <><path className={sheet} d="M52 88a20 20 0 0 1-2-40 30 30 0 0 1 58-4 22 22 0 0 1 2 44Z" /><circle className={soft} cx="80" cy="84" r="17" /><circle className={mark} cx="80" cy="84" r="17" /><path className={mark} d="m73 77 14 14M87 77 73 91" /></>,
  done: <><rect className={sheet} x="42" y="22" width="76" height="80" rx="8" /><path className={line} d="M68 40h36M68 56h28M68 72h32" /><path className={mark} d="m52 40 3 3 6-6M52 56l3 3 6-6M52 72l3 3 6-6" /><circle className={soft} cx="112" cy="90" r="17" /><circle className={mark} cx="112" cy="90" r="17" /><path className={mark} d="m104 90 6 6 10-11" /></>,
};
export const emptyArtNames = Object.keys(art) as EmptyArtName[];

/** Eight quiet line drawings for lists and pages with nothing on them. Decoration: the words beside it say what happened. */
export function EmptyArt({ name, className }: { name: EmptyArtName; className?: string }) {
  return <svg aria-hidden viewBox="0 0 160 120" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("h-32 w-auto fill-none", className)}>{art[name]}</svg>;
}
