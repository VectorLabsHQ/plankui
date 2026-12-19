"use client";

import * as React from "react";

export interface CountUpProps {
  value: number;
  /** Milliseconds for the climb. */
  duration?: number;
  /** Format each frame, e.g. (n) => `$${n.toFixed(0)}`. */
  format?: (n: number) => string;
  className?: string;
}

/** A number that springs to its new value, keeping its speed when the value changes midway. It waits until it is on screen. Static under reduced motion. */
export function CountUp({ value, duration = 900, format = (n) => Math.round(n).toLocaleString(), className }: CountUpProps) {
  const [shown, setShown] = React.useState(value);
  const ref = React.useRef<HTMLSpanElement>(null);
  const at = React.useRef({ x: 0, v: 0 }); // where the number is now, and its speed per second
  React.useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      at.current = { x: value, v: 0 };
      setShown(value);
      return;
    }
    setShown(at.current.x);
    let raf = 0;
    const run = () => {
      // A critically damped spring: settles within `duration`, no overshoot from rest.
      const w = 9200 / duration;
      const a = at.current.x - value;
      const b = at.current.v + w * a;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.max(0, now - start) / 1000;
        const e = Math.exp(-w * t);
        const done = t * 1000 >= duration;
        at.current = done ? { x: value, v: 0 } : { x: value + (a + b * t) * e, v: (b - w * (a + b * t)) * e };
        setShown(at.current.x);
        if (!done) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      io.disconnect();
      run();
    });
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);
  return <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>{format(shown)}</span>;
}
