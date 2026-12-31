"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface AppStoreLink {
  /** Such as "App Store". */
  store: string;
  href: string;
  icon?: React.ReactNode;
  /** What it runs on, such as "iPhone and iPad, iOS 17 or later". */
  needs?: string;
}

export interface AppDownloadProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  stores: AppStoreLink[];
  /** A code people on a computer can scan. */
  qr?: React.ReactNode;
  qrText?: string;
  /** A picture of the app, such as a screenshot in a phone. */
  media?: React.ReactNode;
  className?: string;
}

/**
 * Sends people to the app stores, with a code to scan for those on a computer.
 * The buttons are plain. Apple and Google have rules for their own badges: put the official files in `icon` or `media` if you use them.
 */
export function AppDownload({ title, description, stores, qr, qrText = "Scan with your phone", media, className }: AppDownloadProps) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={cn("@container w-full overflow-hidden rounded-panel bg-paper-2 text-ink", className)}>
      <div className={cn("grid gap-8 p-6 @2xl:p-12", media && "@2xl:grid-cols-2 @2xl:gap-12 @2xl:pb-0")}>
        <div className={cn("grid content-center gap-8", media && "@2xl:pb-12")}>
          <div className="grid gap-3">
            <h2 id={id} className="text-balance font-display text-[clamp(1.875rem,3vw+1rem,3rem)] font-semibold leading-tight tracking-tight">{title}</h2>
            {description && <p className="max-w-md text-pretty text-muted">{description}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <ul className="grid gap-4">
              {stores.map((s) => <li key={s.store} className="grid gap-2"><Button asChild size="lg" className="justify-self-start"><a href={s.href}>{s.icon}Get it on the {s.store}</a></Button>{s.needs && <p className="text-xs text-muted">{s.needs}</p>}</li>)}
            </ul>
            {qr && <figure className="hidden justify-items-center gap-2 @md:grid"><div className="rounded-card bg-white p-3 [&>*]:size-24">{qr}</div><figcaption className="text-xs text-muted">{qrText}</figcaption></figure>}
          </div>
        </div>
        {media && <div className="flex items-end justify-center [&_img]:max-h-96 [&_img]:object-contain">{media}</div>}
      </div>
    </section>
  );
}
