"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Input } from "./input";
import { Segmented } from "./segmented";

export interface SignaturePadProps {
  /** Called with an SVG of the drawn strokes or the typed name, or null once cleared. */
  onChange?: (signature: { kind: "drawn"; svg: string } | { kind: "typed"; name: string } | null) => void;
  label?: string;
  className?: string;
}

type Point = [number, number];
const W = 480;
const H = 160;
// Quadratic curves through the midpoints smooth the raw pointer path.
const path = (pts: Point[]) =>
  pts.length < 2
    ? pts.map(([x, y]) => `M${x} ${y}h.1`).join("")
    : `M${pts[0].join(" ")}` + pts.slice(1).map(([x, y], i) => `Q${pts[i].join(" ")} ${(pts[i][0] + x) / 2} ${(pts[i][1] + y) / 2}`).join("");

/** Sign by drawing, or by typing a name for people who cannot or would rather not draw. */
export function SignaturePad({ onChange, label = "Signature", className }: SignaturePadProps) {
  const [mode, setMode] = React.useState("draw");
  const [strokes, setStrokes] = React.useState<Point[][]>([]);
  const [name, setName] = React.useState("");
  const drawing = React.useRef(false);
  const empty = mode === "draw" ? strokes.length === 0 : !name;

  const at = (e: React.PointerEvent<SVGSVGElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W * 10) / 10, Math.round(((e.clientY - r.top) / r.height) * H * 10) / 10];
  };
  const send = (all: Point[][]) =>
    onChange?.(all.length ? { kind: "drawn", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${all.map((s) => `<path d="${path(s)}"/>`).join("")}</svg>` } : null);
  const clear = () => { setStrokes([]); setName(""); onChange?.(null); };
  const end = () => { if (drawing.current) { drawing.current = false; send(strokes); } };

  return (
    <div className={cn("grid w-full max-w-md gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        <Segmented size="sm" aria-label="How to sign" value={mode} onValueChange={(m) => { setMode(m); clear(); }} options={[{ value: "draw", label: "Draw" }, { value: "type", label: "Type" }]} />
      </div>
      {mode === "draw" ? (
        <div className="relative overflow-hidden rounded-card border border-field-border bg-field text-ink">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={empty ? "Signature area, empty. Choose Type to sign with the keyboard." : "Your drawn signature"}
            className="block aspect-[3/1] w-full cursor-crosshair touch-none"
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              const p = at(e);
              setStrokes((s) => [...s, [p]]);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const p = at(e);
              setStrokes((s) => [...s.slice(0, -1), [...s[s.length - 1], p]]);
            }}
            onPointerUp={end}
            onPointerCancel={end}
          >
            <line x1="24" x2={W - 24} y1="120" y2="120" stroke="var(--rule-2)" strokeWidth="1" />
            {strokes.map((s, i) => <path key={i} d={path(s)} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />)}
          </svg>
          {empty && <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-muted">Sign above the line</p>}
        </div>
      ) : (
        <div className="grid gap-2">
          <Input aria-label="Type your full name" placeholder="Your full name" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); onChange?.(e.target.value.trim() ? { kind: "typed", name: e.target.value.trim() } : null); }} />
          <p aria-hidden className="grid min-h-24 place-items-center truncate rounded-card border border-rule px-4 text-3xl [font-family:'Snell_Roundhand','Segoe_Script',cursive]">{name}</p>
        </div>
      )}
      <div className="flex justify-end gap-2">
        {mode === "draw" && <Button size="sm" variant="ghost" disabled={empty} onClick={() => { const next = strokes.slice(0, -1); setStrokes(next); send(next); }}>Undo</Button>}
        <Button size="sm" variant="ghost" disabled={empty} onClick={clear}>Clear</Button>
      </div>
    </div>
  );
}
