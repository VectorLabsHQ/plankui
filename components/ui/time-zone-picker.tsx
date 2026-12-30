"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Combobox } from "./combobox";

/** How far a zone is from GMT right now, such as "GMT+5:30". */
export function zoneOffset(zone: string, at = new Date()) {
  const part = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "shortOffset" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  return part === "GMT" ? "GMT+0" : part;
}

export interface TimeZonePickerProps {
  /** An IANA name, such as "Europe/Lisbon". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (zone: string) => void;
  /** Zones on offer. Every zone the browser knows by default. */
  zones?: string[];
  /** Show the time in the picked zone under the field. */
  showTime?: boolean;
  name?: string;
  className?: string;
  "aria-label"?: string;
}

/** Finds a time zone by city, region or offset, and shows what time it is there. */
export function TimeZonePicker({ value, defaultValue = "", onValueChange, zones, showTime = true, name, className, ...rest }: TimeZonePickerProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const zone = value ?? own;
  const options = React.useMemo(
    () =>
      (zones ?? Intl.supportedValuesOf("timeZone")).map((z) => {
        const parts = z.replaceAll("_", " ").split("/");
        return { value: z, label: `${parts.at(-1)} (${zoneOffset(z)})`, description: parts.length > 1 ? parts.slice(0, -1).join(", ") : "" };
      }),
    [zones],
  );
  // The clock starts in the browser, so a page drawn on a server never shows an old time.
  const [now, setNow] = React.useState<Date | null>(null);
  React.useEffect(() => {
    if (!showTime) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, [showTime]);
  return (
    <div className={cn("grid gap-2", className)}>
      <Combobox
        aria-label={rest["aria-label"] ?? "Time zone"}
        options={options}
        value={zone}
        onValueChange={(z) => { setOwn(z); onValueChange?.(z); }}
        placeholder="Pick a time zone"
        searchPlaceholder="Search a city or GMT+2"
        emptyText="No zone by that name. Try a bigger city nearby."
      />
      {name && <input type="hidden" name={name} value={zone} />}
      {showTime && zone && now && <p className="text-xs text-muted">It is {now.toLocaleTimeString([], { timeZone: zone, hour: "2-digit", minute: "2-digit", weekday: "long" })} there</p>}
    </div>
  );
}
