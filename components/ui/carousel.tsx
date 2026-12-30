"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface CarouselProps {
  children: React.ReactNode;
  /** Width of each slide, e.g. "100%", "80%" or "280px". */
  slideWidth?: string;
  /** Advance on its own every n milliseconds. Pauses on hover and focus. */
  autoPlay?: number;
  className?: string;
  "aria-label"?: string;
}

/** Slides on a scroll-snap track, with arrows, dots and arrow-key support. Touch swipe works natively. */
export function Carousel({ children, slideWidth = "100%", autoPlay, className, ...rest }: CarouselProps) {
  const slides = React.Children.toArray(children);
  const track = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const go = React.useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + slides.length) % slides.length;
    const child = el.children[n] as HTMLElement | undefined;
    if (!child) return;
    // Right to left, a slide lines up by its right edge and the scroll runs below zero.
    const edge = getComputedStyle(el).direction === "rtl" ? child.offsetWidth - el.offsetWidth : 0;
    el.scrollTo({ left: child.offsetLeft - el.offsetLeft + edge, behavior: "smooth" });
  }, [slides.length]);

  React.useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setIndex(Number((e.target as HTMLElement).dataset.index))),
      { root: el, threshold: 0.6 },
    );
    [...el.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [slides.length]);

  React.useEffect(() => {
    if (!autoPlay || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => go(index + 1), autoPlay);
    return () => window.clearInterval(t);
  }, [autoPlay, paused, index, go]);

  const arrow = "absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-[color:var(--key-border)] bg-key-face text-ink shadow-key hover:bg-[color:var(--key-hover,var(--paper-2))] focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-0";
  return (
    <section
      aria-roledescription="carousel"
      aria-label={rest["aria-label"] ?? "Carousel"}
      className={cn("relative grid grid-cols-1 gap-3", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
        if (e.key === "ArrowRight") { e.preventDefault(); go(index + flip); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(index - flip); }
      }}
    >
      <div className="relative">
        <div
          ref={track}
          tabIndex={0}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth rounded-card [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((s, i) => (
            <div
              key={i}
              data-index={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              className="shrink-0 snap-start"
              style={{ width: slideWidth }}
            >
              {s}
            </div>
          ))}
        </div>
        <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className={cn(arrow, "start-3")}>
          <ChevronLeftIcon className="size-4 rtl:rotate-180" />
        </button>
        <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className={cn(arrow, "end-3")}>
          <ChevronRightIcon className="size-4 rtl:rotate-180" />
        </button>
      </div>
      <div className="flex justify-center">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className="group grid h-6 min-w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-focus"
          >
            <span className={cn("block h-1.5 rounded-full transition-[width,background-color] duration-[var(--dur-short)]", i === index ? "w-5 bg-ink" : "w-1.5 bg-rule-2 group-hover:bg-muted")} />
          </button>
        ))}
      </div>
    </section>
  );
}
