"use client";

import * as React from "react";
import { LaptopIcon, LogOutIcon, MonitorIcon, ShieldIcon, SmartphoneIcon, TabletIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./alert-dialog";
import { Badge } from "./badge";
import { Button } from "./button";
import { Switch } from "./switch";

export interface Session {
  id: string;
  /** Browser and system, such as "Firefox on Windows". */
  device: string;
  kind?: "laptop" | "desktop" | "phone" | "tablet";
  /** Rough place only, such as "Lisbon, Portugal". */
  place?: string;
  /** As you want it shown, such as "Active now" or "3 days ago". */
  lastActive: string;
  /** The session this page is open in. It cannot be signed out here. */
  current?: boolean;
}

export interface SecuritySessionsProps {
  sessions: Session[];
  onSignOut?: (id: string) => void;
  /** Called after the visitor confirms in the dialog. */
  onSignOutOthers?: () => void;
  /** Two-factor sign-in state. Leave it out to hide the row. */
  twoFactor?: boolean;
  onTwoFactorChange?: (on: boolean) => void;
  className?: string;
}

const icons = { laptop: LaptopIcon, desktop: MonitorIcon, phone: SmartphoneIcon, tablet: TabletIcon };

/** Account security: a two-factor switch and the devices signed in, each with Sign out, plus a confirmed sign-out of all others. */
export function SecuritySessions({ sessions, onSignOut, onSignOutOthers, twoFactor, onTwoFactorChange, className }: SecuritySessionsProps) {
  const id = React.useId();
  const others = sessions.filter((s) => !s.current).length;
  return (
    <section aria-label="Sign-in and security" className={cn("vx-glass grid gap-5 rounded-panel border border-card-border bg-card p-5 text-ink shadow-card", className)}>
      {twoFactor != null && (
        <div className="flex items-center gap-3 rounded-input bg-paper-2 px-3 py-3">
          <ShieldIcon aria-hidden className="size-5 shrink-0 text-muted" />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <label htmlFor={id} className="text-sm font-medium">Two-factor sign-in</label>
            <span id={`${id}-note`} className="text-xs text-muted">{twoFactor ? "On. New devices ask for a code from your app." : "Off. Turn it on so a password alone is not enough."}</span>
          </div>
          <Switch id={id} aria-describedby={`${id}-note`} checked={twoFactor} onCheckedChange={onTwoFactorChange} disabled={!onTwoFactorChange} />
        </div>
      )}
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="grid gap-0.5">
            <h3 className="font-semibold">Where you are signed in</h3>
            <p className="text-sm text-muted">Sign out of any device you do not know.</p>
          </div>
          {onSignOutOthers && others > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline">Sign out of all other devices</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Sign out of {others} other {others === 1 ? "device" : "devices"}?</AlertDialogTitle>
                  <AlertDialogDescription>Each one needs your password again. This device stays signed in.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction destructive onClick={onSignOutOthers}>Sign out</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
        <ul className="grid gap-2">
          {sessions.map((s) => {
            const Icon = icons[s.kind ?? "laptop"];
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-input border border-rule px-3 py-2.5">
                <Icon aria-hidden className="size-5 shrink-0 text-muted" />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {s.device}
                    {s.current && <Badge variant="success">This device</Badge>}
                  </span>
                  <span className="text-xs text-muted">{[s.place, s.lastActive].filter(Boolean).join(" · ")}</span>
                </div>
                {onSignOut && !s.current && (
                  <Button variant="ghost" size="sm" onClick={() => onSignOut(s.id)}>
                    <LogOutIcon /> Sign out<span className="sr-only"> of {s.device}</span>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
