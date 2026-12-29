"use client";

import * as React from "react";
import { MicIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";

// The parts of the browser's speech recognition used here; TypeScript does not ship types for it.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
const find = () => {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const errors: Record<string, string> = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser's site settings.",
  "service-not-allowed": "Speech recognition is blocked in this browser.",
  "audio-capture": "No microphone found.",
  "no-speech": "Nothing was heard. Try again.",
  network: "Speech recognition needs a connection.",
};

export interface DictationButtonProps {
  /** Called with each finished phrase. Add it to your text. */
  onTranscript: (text: string) => void;
  /** Called with the words heard so far, before they are final, and with "" when they settle. */
  onInterim?: (text: string) => void;
  /** Called with a sentence you can show when something goes wrong. */
  onError?: (message: string) => void;
  /** The language spoken, such as "en-GB". Defaults to the page's language. */
  lang?: string;
  /** Shown in browsers without speech recognition. By default the button hides itself. */
  fallback?: React.ReactNode;
  disabled?: boolean;
  size?: "icon" | "icon-sm";
  className?: string;
}

/**
 * Turns speech into text with the browser's own speech recognition.
 * Some browsers, Chrome among them, send the audio to their maker's servers to do it, so tell people before they talk.
 */
export function DictationButton({ onTranscript, onInterim, onError, lang, fallback = null, disabled, size = "icon", className }: DictationButtonProps) {
  // Unknown on the server and on the first draw, so both agree.
  const [supported, setSupported] = React.useState<boolean | null>(null);
  const [on, setOn] = React.useState(false);
  const rec = React.useRef<Recognition | null>(null);
  const calls = React.useRef({ onTranscript, onInterim, onError });
  React.useEffect(() => { calls.current = { onTranscript, onInterim, onError }; });
  React.useEffect(() => {
    setSupported(!!find());
    return () => { if (rec.current) { rec.current.onend = null; rec.current.abort(); } };
  }, []);

  if (supported === null) return null;
  if (!supported) return <>{fallback}</>;

  const start = () => {
    const r = new (find()!)();
    r.lang = lang ?? (document.documentElement.lang || navigator.language);
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let hearing = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const said = e.results[i][0].transcript;
        if (e.results[i].isFinal) calls.current.onTranscript(said.trim());
        else hearing += said;
      }
      calls.current.onInterim?.(hearing);
    };
    r.onerror = (e) => { if (e.error !== "aborted") calls.current.onError?.(errors[e.error] ?? "Dictation stopped. Try again."); };
    r.onend = () => { rec.current = null; setOn(false); calls.current.onInterim?.(""); };
    rec.current = r;
    try {
      r.start();
      setOn(true);
    } catch {
      rec.current = null;
      onError?.("Dictation could not start. Try again.");
    }
  };

  return (
    <Button type="button" variant={on ? "soft" : "ghost"} size={size} disabled={disabled} aria-pressed={on} aria-label="Dictate" onClick={() => (on ? rec.current?.stop() : start())} className={className}>
      {on ? (
        <span aria-hidden className="flex h-4 items-center gap-1">
          {[0, 1, 2].map((i) => <span key={i} className={cn("w-0.5 animate-pulse rounded-full bg-current motion-reduce:animate-none", i === 1 ? "h-4" : "h-2")} style={{ animationDelay: `${i * 180}ms`, animationDuration: "900ms" }} />)}
        </span>
      ) : <MicIcon />}
    </Button>
  );
}
