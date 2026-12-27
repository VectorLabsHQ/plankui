"use client";

import * as React from "react";
import { GlobeIcon, LinkIcon, LockIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Input } from "./input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export interface AccessPerson {
  id: string;
  name: string;
  email: string;
  role: string;
  src?: string;
}

export interface ShareAccessProps {
  /** What is being shared, such as "Autumn plan". */
  name: string;
  people: AccessPerson[];
  /** Roles people can be given, weakest first. */
  roles?: { value: string; label: string }[];
  /** Invites someone. Throw an Error to show its message. */
  onInvite: (email: string, role: string) => void | Promise<unknown>;
  onRoleChange?: (id: string, role: string) => void;
  onRemove?: (id: string) => void;
  /** The link people can copy. */
  link: string;
  /** Whether anyone with the link can open it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const ROLES = [{ value: "view", label: "Can view" }, { value: "comment", label: "Can comment" }, { value: "edit", label: "Can edit" }];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RolePick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

/** Who can open something: invite by email, change roles, and open or close the link. Put it in a Dialog or Popover. */
export function ShareAccess({ name, people, roles = ROLES, onInvite, onRoleChange, onRemove, link, open = false, onOpenChange, className }: ShareAccessProps) {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState(roles[0].value);
  const [error, setError] = React.useState<string>();
  const [busy, setBusy] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const id = React.useId();

  const invite = async () => {
    const to = email.trim();
    if (!EMAIL.test(to)) return setError("Enter an email address like name@company.example.");
    if (people.some((p) => p.email.toLowerCase() === to.toLowerCase())) return setError("That person already has access.");
    setBusy(true);
    try {
      await onInvite(to, role);
      setEmail("");
      setSaid(`Invited ${to}`);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "The invite did not send. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setSaid("Copying is blocked in this browser.");
    }
  };
  const options = [...roles, ...(onRemove ? [{ value: "remove", label: "Remove" }] : [])];

  return (
    <section aria-labelledby={id} className={cn("vx-glass @container grid w-full max-w-lg gap-4 rounded-panel border border-card-border bg-card p-6 text-sm text-ink shadow-card", className)}>
      <h3 id={id} className="text-lg font-semibold">Share {name}</h3>
      <form noValidate className="grid gap-2" onSubmit={(e) => { e.preventDefault(); void invite(); }}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 @md:grid-cols-[minmax(0,1fr)_9rem_auto]">
          <Input type="email" aria-label="Email to invite" placeholder="name@company.example" autoComplete="off" value={email} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => { setEmail(e.target.value); setError(undefined); setSaid(""); }} className="col-span-2 @md:col-span-1" />
          <RolePick label="Role" value={role} onChange={setRole} options={roles} />
          <Button type="submit" loading={busy}>Invite</Button>
        </div>
        {error && <p id={`${id}-e`} role="alert" className="text-danger">{error}</p>}
        <p role="status" className={cn("text-muted", !said && "sr-only")}>{said}</p>
      </form>
      <ul aria-label="People with access" className="grid gap-3">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <Avatar src={p.src} fallback={p.name.split(" ").map((n) => n[0]).join("").slice(0, 2)} size="sm" />
            <span className="grid min-w-0 flex-1"><span className="truncate font-medium">{p.name}</span><span className="truncate text-xs text-muted">{p.email}</span></span>
            {p.role === "owner" || !onRoleChange
              ? <span className="px-3 text-muted">{p.role === "owner" ? "Owner" : roles.find((r) => r.value === p.role)?.label}</span>
              : <div className="w-36 shrink-0"><RolePick label={`Access for ${p.name}`} value={p.role} onChange={(v) => (v === "remove" ? onRemove?.(p.id) : onRoleChange(p.id, v))} options={options} /></div>}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-4">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-paper-3 text-ink-2 [&_svg]:size-4">{open ? <GlobeIcon /> : <LockIcon />}</span>
        <div className="min-w-0 flex-1 basis-40">
          <p className="font-medium">{open ? "Anyone with the link" : "Only people invited"}</p>
          {onOpenChange && <button type="button" onClick={() => onOpenChange(!open)} className="min-h-6 rounded-sm text-muted underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus">{open ? "Limit to people invited" : "Let anyone with the link view"}</button>}
        </div>
        <Button variant="secondary" onClick={copy}><LinkIcon />{copied ? "Copied" : "Copy link"}</Button>
      </div>
    </section>
  );
}
