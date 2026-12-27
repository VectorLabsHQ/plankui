"use client";

import * as React from "react";
import { ArrowUpIcon, MicIcon, PlusIcon, SquareIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

/** Glow presets: an iridescent band, or a single hue. */
export const composerGlows = {
  iridescent: ["oklch(78% 0.16 350)", "oklch(72% 0.17 300)", "oklch(72% 0.15 255)", "oklch(84% 0.13 175)", "oklch(86% 0.13 90)"],
  blue: ["oklch(80% 0.12 245)", "oklch(62% 0.2 262)", "oklch(74% 0.14 230)"],
  violet: ["oklch(80% 0.12 300)", "oklch(58% 0.22 292)", "oklch(74% 0.15 320)"],
  pink: ["oklch(82% 0.12 350)", "oklch(64% 0.21 355)", "oklch(78% 0.14 20)"],
  green: ["oklch(86% 0.14 150)", "oklch(66% 0.17 155)", "oklch(84% 0.12 120)"],
  orange: ["oklch(86% 0.12 80)", "oklch(72% 0.17 55)", "oklch(80% 0.14 30)"],
} as const;
export type ComposerGlow = keyof typeof composerGlows;

export interface ComposerProps {
  placeholder?: string;
  /** While true, a light band travels the rim and the send key becomes stop. The effect fades in and out. */
  loading?: boolean;
  /** Colour of the light. */
  glow?: ComposerGlow;
  /** Seconds for one lap of the rim. */
  speed?: number;
  /** Controls between the field and the mic, such as a model picker. */
  tools?: React.ReactNode;
  /** Shows the plus button. */
  onAttach?: () => void;
  /** Shows the microphone button. */
  onDictate?: () => void;
  onSubmit?: (text: string) => void;
  onStop?: () => void;
  className?: string;
}

/** A chat input. Enter submits, Shift+Enter adds a line. */
export function Composer({ placeholder = "Ask me anything", loading = false, glow = "iridescent", speed = 4.5, tools, onAttach, onDictate, onSubmit, onStop, className }: ComposerProps) {
  const [text, setText] = React.useState("");
  const shell = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0, r: 28 });
  const id = React.useId().replace(/:/g, "");
  const stops = composerGlows[glow];

  React.useLayoutEffect(() => {
    const el = shell.current;
    if (!el) return;
    const measure = () => {
      const { width: w, height: h } = el.getBoundingClientRect();
      const f = parseFloat(getComputedStyle(el).getPropertyValue("--radius-factor")) || 0;
      setBox({ w, h, r: f === 0 ? 0 : Math.min(h / 2, 28 * f) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const send = () => {
    if (!text.trim() || loading) return;
    onSubmit?.(text.trim());
    setText("");
  };

  const rect = (props: React.SVGProps<SVGRectElement>) => (
    <rect x={0.75} y={0.75} width={Math.max(0, box.w - 1.5)} height={Math.max(0, box.h - 1.5)} rx={box.r} ry={box.r} pathLength={100} fill="none" {...props} />
  );
  const lap = { animationDuration: `${speed}s` };

  return (
    <div className={cn("relative isolate", className)}>
      <div
        ref={shell}
        className={cn(
          "vx-glass relative flex items-end gap-2 border bg-field p-2 shadow-field transition-[border-color,box-shadow] duration-500",
          loading ? "border-transparent shadow-[0_10px_40px_-12px_oklch(0%_0_0/calc(var(--sh-a)*3))]" : "border-field-border has-[textarea:focus]:field-focus", // taste-skill-ignore: lifts only while the agent works
        )}
        style={{ borderRadius: box.r }}
      >
        {onAttach && (
          <button
            type="button"
            onClick={onAttach}
            aria-label="Add an attachment"
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus"
          >
            <PlusIcon className="size-5" />
          </button>
        )}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-busy={loading || undefined}
          className={cn("field-sizing-content max-h-40 min-h-9 min-w-0 flex-1 resize-none bg-transparent py-2 text-base text-ink outline-none placeholder:text-muted", !onAttach && "pl-3")}
        />
        {tools}
        {onDictate && (
          <button
            type="button"
            onClick={onDictate}
            aria-label="Dictate"
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus"
          >
            <MicIcon className="size-4" />
          </button>
        )}
        <button
          type="button"
          onClick={loading ? onStop : send}
          aria-label={loading ? "Stop" : "Send"}
          disabled={!loading && !text.trim()}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-[color:var(--btn-border)] bg-[color:var(--btn-bg)] [background-image:var(--btn-image)] text-accent-ink shadow-key-accent transition-[opacity,transform] duration-[var(--dur-micro)] hover:brightness-110 active:scale-95 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {loading ? <SquareIcon className="size-3.5 fill-current" /> : <ArrowUpIcon className="size-4" />}
        </button>
      </div>

      {box.w > 0 && (
        <svg
          aria-hidden
          width={box.w}
          height={box.h}
          className={cn("pointer-events-none absolute left-0 top-0 overflow-visible transition-opacity duration-500 ease-[var(--ease-out)]", loading ? "opacity-100" : "opacity-0")}
        >
          <defs>
            <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={box.w} y2={box.h}>
              {stops.map((c, i) => <stop key={i} offset={`${(i / (stops.length - 1)) * 100}%`} stopColor={c} />)}
            </linearGradient>
            <filter id={`${id}-bloom`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9" /></filter>
            <filter id={`${id}-glow`} x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="2.5" /></filter>
            <clipPath id={`${id}-inside`}>{rect({})}</clipPath>
          </defs>
          {/* outline under the light */}
          {rect({ stroke: "var(--field-border)", strokeWidth: 1, opacity: 0.6 })}
          {/* soft bloom, clipped to bleed inward behind the band */}
          <g clipPath={`url(#${id}-inside)`}>
            {rect({ stroke: `url(#${id}-g)`, strokeWidth: 22, strokeDasharray: "24 76", filter: `url(#${id}-bloom)`, opacity: 0.55, className: "vx-rim", style: lap })}
          </g>
          {/* glow on the rim */}
          {rect({ stroke: `url(#${id}-g)`, strokeWidth: 5, strokeDasharray: "20 80", filter: `url(#${id}-glow)`, opacity: 0.85, className: "vx-rim", style: { ...lap, animationDelay: `-${speed * 0.02}s` } })}
          {/* the crisp leading line */}
          {rect({ stroke: `url(#${id}-g)`, strokeWidth: 1.75, strokeDasharray: "14 86", strokeLinecap: "round", className: "vx-rim", style: { ...lap, animationDelay: `-${speed * 0.05}s` } })}
        </svg>
      )}
    </div>
  );
}
