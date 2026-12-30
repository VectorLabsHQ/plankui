"use client";

import * as React from "react";
import { CaptionsIcon, MaximizeIcon, MinimizeIcon, PauseIcon, PlayIcon, VolumeIcon, VolumeOffIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { clock } from "./audio-player";

export interface VideoPlayerProps {
  src: string;
  /** Names the video. */
  title: string;
  /** A picture for before it plays. */
  poster?: string;
  /** Subtitle files (WebVTT). The first one is used. */
  captions?: { src: string; label: string; lang: string }[];
  /** Named moments, drawn as gaps in the bar. */
  chapters?: { at: number; title: string }[];
  /** Speeds the button steps through. */
  speeds?: number[];
  /** Shape before the video has loaded, as width / height. */
  ratio?: number;
  loop?: boolean;
  className?: string;
}

/** The chapter playing at `s` seconds. */
export const chapterAt = (chapters: { at: number; title: string }[], s: number) => chapters.filter((c) => c.at <= s).at(-1);

const key = "grid size-9 shrink-0 place-items-center rounded-input text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white [&_svg]:size-5";

/** Plays a video with captions, chapters, speed and full screen. Every control also has a key. */
export function VideoPlayer({ src, title, poster, captions = [], chapters = [], speeds = [1, 1.25, 1.5, 2], ratio = 16 / 9, loop, className }: VideoPlayerProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const video = React.useRef<HTMLVideoElement>(null);
  const idle = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const [playing, setPlaying] = React.useState(false);
  const [at, setAt] = React.useState(0);
  const [length, setLength] = React.useState(0);
  const [loaded, setLoaded] = React.useState(0);
  const [muted, setMuted] = React.useState(false);
  const [speed, setSpeed] = React.useState(speeds[0] ?? 1);
  const [subs, setSubs] = React.useState(false);
  const [full, setFull] = React.useState(false);
  const [quiet, setQuiet] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const change = () => setFull(!!box.current && document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", change);
    return () => { document.removeEventListener("fullscreenchange", change); clearTimeout(idle.current); };
  }, []);
  React.useEffect(() => { const t = video.current?.textTracks[0]; if (t) t.mode = subs ? "showing" : "hidden"; }, [subs, src]);

  const wake = () => { setQuiet(false); clearTimeout(idle.current); idle.current = setTimeout(() => setQuiet(true), 2600); };
  const toggle = () => { const v = video.current!; if (v.paused) v.play().catch(() => {}); else v.pause(); wake(); };
  const seek = (s: number) => { const v = video.current!; if (!length) return; v.currentTime = Math.min(length, Math.max(0, s)); setAt(v.currentTime); wake(); };
  const mute = () => { video.current!.muted = !video.current!.muted; };
  const screen = () => { if (document.fullscreenElement) void document.exitFullscreen(); else box.current?.requestFullscreen?.().catch(() => {}); };
  const faster = () => { const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length]; video.current!.playbackRate = next; setSpeed(next); };
  const now = chapterAt(chapters, at);
  const hidden = playing && quiet;

  return (
    <div
      ref={box}
      role="group"
      aria-label={title}
      onPointerMove={wake}
      onFocus={wake}
      onKeyDown={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const onBar = (e.target as HTMLElement).tagName === "INPUT";
        const does: Record<string, () => void> = { k: toggle, m: mute, f: screen, c: () => captions.length && setSubs((x) => !x), j: () => seek(at - 10), l: () => seek(at + 10) };
        if (!onBar) Object.assign(does, { ArrowLeft: () => seek(at - 5), ArrowRight: () => seek(at + 5) });
        if (onBar) does[" "] = toggle;
        const run = does[e.key.length === 1 ? e.key.toLowerCase() : e.key];
        if (run) { e.preventDefault(); run(); }
      }}
      className={cn("relative isolate overflow-hidden rounded-panel bg-black text-white", full && "rounded-none", hidden && "cursor-none", className)}
    >
      <video
        ref={video} src={src} poster={poster} playsInline loop={loop} preload="metadata" aria-label={title}
        onClick={toggle}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
        onDurationChange={(e) => setLength(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onProgress={(e) => { const b = e.currentTarget.buffered; setLoaded(b.length ? b.end(b.length - 1) : 0); }}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
        onLoadStart={() => setFailed(false)} onError={() => setFailed(true)}
        style={full ? undefined : { aspectRatio: ratio }}
        className="block size-full object-contain"
      >
        {captions.map((c) => <track key={c.src} kind="captions" src={c.src} label={c.label} srcLang={c.lang} />)}
      </video>
      {failed ? <p role="alert" className="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center text-sm">This video could not be loaded.</p> : (
        <>
          {!playing && at === 0 && (
            <button type="button" tabIndex={-1} aria-hidden onClick={toggle} className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 hover:bg-black/75"><PlayIcon className="size-7" /></button>
          )}
          <div className={cn("absolute inset-x-0 bottom-0 grid grid-cols-1 gap-1 bg-[linear-gradient(to_top,rgb(0_0_0/0.8),transparent)] px-3 pb-2 pt-8 transition-opacity duration-200 focus-within:opacity-100", hidden && "opacity-0")}>{/* taste-skill-ignore: the shade that keeps the controls readable on any video */}
            <div dir="ltr" className="relative flex h-6 items-center">
              <span aria-hidden className="absolute inset-x-0 h-1 overflow-hidden rounded-full bg-white/25">
                <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${length ? (loaded / length) * 100 : 0}%` }} />
                <span className="absolute inset-y-0 left-0 bg-white" style={{ width: `${length ? (at / length) * 100 : 0}%` }} />
                {length > 0 && chapters.filter((c) => c.at > 0 && c.at < length).map((c) => <span key={c.at} className="absolute inset-y-0 w-1 -translate-x-1/2 bg-black" style={{ left: `${(c.at / length) * 100}%` }} />)}
              </span>
              <input
                type="range" min={0} max={length || 1} step={0.1} value={at} disabled={!length}
                onChange={(e) => seek(+e.target.value)}
                aria-label="Position" aria-valuetext={`${clock(at)} of ${clock(length)}${now ? `, ${now.title}` : ""}`}
                className="relative h-6 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-white focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <button type="button" className={key} aria-label={playing ? "Pause" : "Play"} onClick={toggle}>{playing ? <PauseIcon /> : <PlayIcon />}</button>
              <button type="button" className={key} aria-label={muted ? "Turn sound on" : "Mute"} onClick={mute}>{muted ? <VolumeOffIcon /> : <VolumeIcon />}</button>
              <span className="min-w-0 flex-1 truncate px-1 text-xs tabular-nums">{clock(at)} / {clock(length)}{now && <span className="ms-3 text-white/80">{now.title}</span>}</span>
              {captions.length > 0 && <button type="button" className={cn(key, subs && "bg-white/20")} aria-label="Captions" aria-pressed={subs} onClick={() => setSubs(!subs)}><CaptionsIcon /></button>}
              {speeds.length > 1 && <button type="button" className={cn(key, "w-auto min-w-9 px-2 text-xs font-medium tabular-nums")} aria-label={`Speed, ${speed} times`} onClick={faster}>{speed}×</button>}
              <button type="button" className={key} aria-label={full ? "Leave full screen" : "Full screen"} onClick={screen}>{full ? <MinimizeIcon /> : <MaximizeIcon />}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
