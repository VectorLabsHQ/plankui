"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Checkbox } from "./checkbox";
import { Switch } from "./switch";

export interface NotificationTopic {
  id: string;
  label: string;
  description?: string;
  /** Channels people cannot turn off, such as email for security. */
  locked?: string[];
}

export interface NotificationSettingsProps {
  topics: NotificationTopic[];
  channels: { id: string; label: string }[];
  /** Channel ids that are on, for each topic id. */
  value: Record<string, string[]>;
  onValueChange: (value: Record<string, string[]>) => void;
  /** Everything but the locked ones is held back. Leave `onPausedChange` out to hide the switch. */
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  title?: string;
  className?: string;
}

/** Which news reaches people, and how. One row for each topic, one column for each channel. */
export function NotificationSettings({ topics, channels, value, onValueChange, paused = false, onPausedChange, title = "Notifications", className }: NotificationSettingsProps) {
  const id = React.useId();
  const has = (t: NotificationTopic, c: string) => !!t.locked?.includes(c) || !!value[t.id]?.includes(c);
  const free = (c: string) => topics.filter((t) => !t.locked?.includes(c));
  const set = (c: string, on: boolean, list: NotificationTopic[]) =>
    onValueChange({ ...value, ...Object.fromEntries(list.map((t) => [t.id, on ? [...new Set([...(value[t.id] ?? []), c])] : (value[t.id] ?? []).filter((x) => x !== c)])) });
  return (
    <section aria-labelledby={`${id}-title`} className={cn("vx-glass grid w-full gap-4 rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">{title}</h2>
        {onPausedChange && <label className="flex items-center gap-3 text-sm text-ink-2">Pause all <Switch checked={paused} onCheckedChange={onPausedChange} /></label>}
      </div>
      <div className="-mx-2 overflow-x-auto px-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule text-xs text-muted">
              <th scope="col" className="pb-3 text-start font-medium">Topic</th>
              {channels.map((c) => {
                const n = free(c.id).filter((t) => has(t, c.id)).length;
                return (
                  <th key={c.id} scope="col" className="w-14 px-1 pb-3 font-medium @md:w-20">
                    <span className="grid justify-items-center gap-2">
                      {c.label}
                      <Checkbox aria-label={`${c.label} for every topic`} disabled={paused || !free(c.id).length} checked={n === 0 ? false : n === free(c.id).length ? true : "indeterminate"} onCheckedChange={(on) => set(c.id, on === true, free(c.id))} />
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {topics.map((t) => (
              <tr key={t.id}>
                <th scope="row" className="py-3 pe-4 text-start font-normal"><span className="block font-medium text-ink">{t.label}</span>{t.description && <span className="block text-muted">{t.description}</span>}</th>
                {channels.map((c) => {
                  const locked = !!t.locked?.includes(c.id);
                  return <td key={c.id} className="px-1"><span className="grid place-items-center"><Checkbox aria-label={`${t.label} by ${c.label.toLowerCase()}${locked ? ", always on" : ""}`} checked={has(t, c.id)} disabled={locked || paused} onCheckedChange={(on) => set(c.id, on === true, [t])} /></span></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" className="text-xs text-muted">{paused ? "Paused. Your choices are kept for when you turn it back on." : topics.some((t) => t.locked?.length) ? "Some messages are always sent, to keep your account safe." : ""}</p>
    </section>
  );
}
