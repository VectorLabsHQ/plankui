"use client";

import * as React from "react";
import { CheckIcon, ClockIcon, MailIcon, MapPinIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Input } from "./input";
import { Field } from "./label";
import { Textarea } from "./textarea";

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export interface ContactSectionProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Sends the message. Throw or reject to show an error. */
  onSend: (message: ContactMessage) => Promise<void> | void;
  email?: string;
  /** A district or city only, such as "Shoreditch, London". */
  office?: string;
  /** Opening hours, such as "Monday to Friday, 9:00–17:30". */
  hours?: string;
  className?: string;
}

type Errors = Partial<Record<keyof ContactMessage, string>>;

function check(m: ContactMessage): Errors {
  const e: Errors = {};
  if (!m.name.trim()) e.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email.trim())) e.email = "Enter an email address like you@company.com.";
  if (m.message.trim().length < 10) e.message = "Write at least 10 characters.";
  return e;
}

/** A page section with a short contact form (name, email, message, with errors and a sent state) beside the email, office area and hours. */
export function ContactSection({ title = "Get in touch", description, onSend, email, office, hours, className }: ContactSectionProps) {
  const empty = { name: "", email: "", message: "" };
  const [form, setForm] = React.useState<ContactMessage>(empty);
  const [errors, setErrors] = React.useState<Errors>({});
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed">("idle");
  const set = (k: keyof ContactMessage) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = check(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    try {
      await onSend({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim() });
      setState("sent");
      setForm(empty);
    } catch {
      setState("failed");
    }
  };
  const details = [
    email && { icon: <MailIcon />, label: "Email", value: <a href={`mailto:${email}`} className="text-accent hover:underline">{email}</a> },
    office && { icon: <MapPinIcon />, label: "Office", value: office },
    hours && { icon: <ClockIcon />, label: "Hours", value: hours },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: React.ReactNode }[];
  return (
    <section className={cn("@container grid w-full gap-8 text-ink", className)}>
      <div className="grid max-w-2xl gap-3">
        {title && <h2 className="font-display text-[clamp(1.5rem,2vw+1rem,2.25rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
        {description && <p className="text-muted">{description}</p>}
      </div>
      <div className="grid gap-6 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <form noValidate onSubmit={submit} className="vx-glass grid content-start gap-4 rounded-panel border border-card-border bg-card p-5 shadow-card">
          <div className="grid gap-4 @xl:grid-cols-2">
            <Field label="Name" error={errors.name}><Input name="name" autoComplete="name" value={form.name} onChange={set("name")} /></Field>
            <Field label="Email" error={errors.email}><Input name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} /></Field>
          </div>
          <Field label="Message" error={errors.message}><Textarea name="message" rows={5} value={form.message} onChange={set("message")} /></Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" aria-busy={state === "sending" || undefined} disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : "Send message"}
            </Button>
            <p role="status" className={cn("text-sm", state === "failed" ? "text-danger-wash-ink" : "text-muted")}>
              {state === "sent" && <span className="inline-flex items-center gap-1.5"><CheckIcon aria-hidden className="size-4 text-success" /> Sent. We reply within one working day.</span>}
              {state === "failed" && "That did not send. Check your connection and try again."}
            </p>
          </div>
        </form>
        {details.length > 0 && (
          <dl className="grid content-start gap-5">
            {details.map((d) => (
              <div key={d.label} className="flex gap-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-input bg-accent-wash text-accent-wash-ink [&_svg]:size-[18px]">{d.icon}</span>
                <div className="grid gap-0.5">
                  <dt className="text-sm text-muted">{d.label}</dt>
                  <dd className="font-medium">{d.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
