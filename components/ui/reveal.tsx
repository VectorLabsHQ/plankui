"use client";

import * as React from "react";

export interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  /** The element to render, such as "ul" for a list of cards. */
  as?: "div" | "ul" | "ol" | "dl" | "section";
  /** Also animate items already on screen when the page opens. */
  appear?: boolean;
}

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Its children rise in one after another as each scrolls into view, once. Charts inside wait for that moment too. */
export function Reveal({ as = "div", appear = false, ...props }: RevealProps) {
  const Tag = as as "div";
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (!ref.current || still() || !("IntersectionObserver" in window)) return;
    const items = ([...ref.current.children] as HTMLElement[]).filter((el) => appear || el.getBoundingClientRect().top >= window.innerHeight);
    const io = new IntersectionObserver((seen) => {
      seen.filter((e) => e.isIntersecting).forEach((e, i) => {
        const el = e.target as HTMLElement;
        el.style.setProperty("--reveal-i", `${i}`);
        el.dataset.reveal = "in";
        io.unobserve(el);
      });
    });
    items.forEach((el) => {
      el.dataset.reveal = "wait";
      io.observe(el);
    });
    return () => {
      io.disconnect();
      items.forEach((el) => delete el.dataset.reveal);
    };
  }, [appear]);
  return <Tag ref={ref} {...props} />;
}

/** Shrinks an element away, then calls `done` to remove it, so its neighbours glide into the gap. */
export function collapse(el: HTMLElement | null | undefined, done: () => void) {
  if (!el || still()) return done();
  const { offsetHeight, parentElement } = el;
  const gap = parentElement ? parseFloat(getComputedStyle(parentElement).rowGap) || 0 : 0;
  Object.assign(el.style, { overflow: "hidden", pointerEvents: "none" });
  el.animate(
    [{ height: `${offsetHeight}px`, opacity: 1 }, { height: 0, minHeight: 0, paddingBlock: 0, borderWidth: 0, marginBottom: `${-gap}px`, opacity: 0 }],
    { duration: 300, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" },
  );
  // A timer, not onfinish: animations stand still in a background tab and the item would stay.
  window.setTimeout(done, 300);
}
