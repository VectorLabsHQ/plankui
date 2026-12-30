"use client";

import * as React from "react";
import { WifiIcon, WifiOffIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

const listen = (fn: () => void) => {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => { window.removeEventListener("online", fn); window.removeEventListener("offline", fn); };
};

/** Whether the browser has a connection. True on the server. */
export function useOnline() {
  return React.useSyncExternalStore(listen, () => navigator.onLine, () => true);
}

export interface OfflineNoticeProps {
  /** Say it yourself, such as from failed requests. Reads the browser by default. */
  online?: boolean;
  offlineText?: React.ReactNode;
  onlineText?: React.ReactNode;
  /** Milliseconds the "back online" line stays. */
  stay?: number;
  className?: string;
}

/** Tells people the connection is gone, and for a moment that it is back. Nothing shows the rest of the time. */
export function OfflineNotice({ online, offlineText = "You are offline. Changes are kept here until you are back.", onlineText = "Back online.", stay = 3000, className }: OfflineNoticeProps) {
  const browser = useOnline();
  const on = online ?? browser;
  const [back, setBack] = React.useState(false);
  const was = React.useRef(on);
  React.useEffect(() => {
    if (was.current === on) return;
    was.current = on;
    setBack(on);
    if (!on) return;
    const t = setTimeout(() => setBack(false), stay);
    return () => clearTimeout(t);
  }, [on, stay]);
  return (
    <div role="status" className={className}>
      {(!on || back) && (
        <p className={cn("vx-fade-up flex items-center gap-2 rounded-card px-4 py-3 text-sm font-medium", on ? "bg-success-wash text-success-wash-ink" : "bg-warning-wash text-warning-wash-ink")}>
          {on ? <WifiIcon aria-hidden className="size-4 shrink-0" /> : <WifiOffIcon aria-hidden className="size-4 shrink-0" />}
          {on ? onlineText : offlineText}
        </p>
      )}
    </div>
  );
}
