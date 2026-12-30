"use client";

import * as React from "react";
import { PauseIcon, PlayIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export interface AudioPlayerProps {
  src: string;
  title: string;
  /** Loudness along the file, from 0 to 1. Without it the player shows a plain bar. */
  peaks?: number[];
  /** Length in seconds, shown before the file has loaded. */
  duration?: number;
  /** Speeds the button steps through. */
  speeds?: number[];
  className?: string;
}

/** Seconds as 0:07, 12:30 or 1:02:05. */
export function clock(s: number) {
  const n = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
  const two = (x: number) => String(x).padStart(2, "0");
  return n >= 3600 ? `${Math.floor(n / 3600)}:${two(Math.floor(n / 60) % 60)}:${two(n % 60)}` : `${Math.floor(n / 60)}:${two(n % 60)}`;
}

/** Shrinks samples to `count` bars, the loudest of each stretch, scaled so the loudest bar is 1. */
export function toPeaks(samples: ArrayLike<number>, count: number) {
  const size = samples.length / count;
  const out = Array.from({ length: count }, (_, i) => {
    let top = 0;
    for (let j = Math.floor(i * size); j < Math.floor((i + 1) * size); j++) top = Math.max(top, Math.abs(samples[j]));
    return top;
  });
  const max = Math.max(...out) || 1;
  return out.map((p) => p / max);
}

/** Reads the peaks of a recording in the browser. Do it once, when people upload, and store the result with the file. */
export async function readPeaks(file: Blob, count = 72) {
  const audio = new AudioContext();
  try {
    return toPeaks((await audio.decodeAudioData(await file.arrayBuffer())).getChannelData(0), count);
  } finally {
    void audio.close();
  }
}

/** Plays one recording: its shape, where you are in it, and a speed button. */
export function AudioPlayer({ src, title, peaks, duration, speeds = [1, 1.25, 1.5, 2], className }: AudioPlayerProps) {
  const audio = React.useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [at, setAt] = React.useState(0);
  const [length, setLength] = React.useState(duration ?? 0);
  const [speed, setSpeed] = React.useState(speeds[0]);
  const [failed, setFailed] = React.useState(false);
  const done = length ? Math.min(1, at / length) : 0;

  // The element reports the time a few times a second: too coarse to look smooth on a short file.
  React.useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      if (audio.current) setAt(audio.current.currentTime);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const seek = (s: number) => {
    const to = Math.min(length, Math.max(0, s));
    setAt(to);
    if (audio.current) audio.current.currentTime = to;
  };
  const point = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * length);
  };
  const next = () => {
    const s = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(s);
    if (audio.current) audio.current.playbackRate = s;
  };
  const bars = peaks?.length ? peaks : null;

  return (
    <div role="group" aria-label={title} className={cn("vx-glass grid w-full gap-3 rounded-card border border-card-border bg-card p-4 text-ink shadow-card", className)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => { if (Number.isFinite(e.currentTarget.duration)) setLength(e.currentTarget.duration); setFailed(false); }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); seek(0); }}
        onError={() => { setFailed(true); setPlaying(false); }}
      />
      <p className="truncate text-sm font-medium">{title}</p>
      <div className="flex items-center gap-3">
        <IconButton
          variant="primary"
          label={playing ? "Pause" : "Play"}
          icon={playing ? <PauseIcon /> : <PlayIcon />}
          disabled={failed}
          className="rounded-full"
          onClick={() => { const a = audio.current!; if (playing) a.pause(); else { a.playbackRate = speed; a.play().catch(() => setFailed(true)); } }}
        />
        <div
          dir="ltr"
          role="slider"
          tabIndex={failed ? -1 : 0}
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(at)}
          aria-valuetext={`${clock(at)} of ${clock(length)}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); point(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}
          onKeyDown={(e) => {
            const to = { ArrowRight: at + 5, ArrowUp: at + 5, ArrowLeft: at - 5, ArrowDown: at - 5, PageUp: at + 30, PageDown: at - 30, Home: 0, End: length }[e.key];
            if (to === undefined) return;
            e.preventDefault();
            seek(to);
          }}
          className="relative flex h-10 min-w-0 flex-1 cursor-pointer touch-none items-center gap-px rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {bars ? bars.map((p, i) => (
            <span key={i} aria-hidden style={{ height: `${Math.max(8, p * 100)}%` }} className={cn("min-w-0 flex-1 rounded-full", (i + 0.5) / bars.length <= done ? "bg-accent" : "bg-rule-2")} />
          )) : (
            <span aria-hidden className="relative h-1 w-full overflow-hidden rounded-full bg-rule-2"><span className="absolute inset-0 origin-left bg-accent" style={{ transform: `scaleX(${done})` }} /></span>
          )}
        </div>
        <Button type="button" size="sm" variant="ghost" aria-label={`Speed, ${speed} times`} onClick={next} className="w-14 tabular-nums">{speed}×</Button>
      </div>
      <p className="flex justify-between text-xs tabular-nums text-muted">
        {failed ? <span role="alert" className="text-danger-wash-ink">This recording could not be loaded.</span> : <><span>{clock(at)}</span><span>{clock(length)}</span></>}
      </p>
    </div>
  );
}
