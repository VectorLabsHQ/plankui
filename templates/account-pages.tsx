"use client";

import * as React from "react";
import { ArrowLeftIcon, CheckIcon, ClockIcon, MailIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP } from "@/components/ui/input-otp";
import { Field } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Segmented } from "@/components/ui/segmented";

type Step = "forgot" | "sent" | "reset" | "done" | "expired";
const steps: { value: Step; label: string }[] = [{ value: "forgot", label: "Forgot" }, { value: "sent", label: "Sent" }, { value: "reset", label: "Reset" }, { value: "expired", label: "Expired" }];

function Mark({ children }: { children: React.ReactNode }) {
  return <span className="grid size-12 place-items-center rounded-full bg-accent-wash text-accent-wash-ink [&_svg]:size-6">{children}</span>;
}

/** `hideNav` drops the page header when a host page already provides one. */
export default function AccountPagesTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [step, setStep] = React.useState<Step>("forgot");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [wait, setWait] = React.useState(0);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const go = (s: Step) => { moved.current = true; setError(""); setStep(s); };
  React.useEffect(() => { if (moved.current) heading.current?.focus(); moved.current = false; }, [step]);
  React.useEffect(() => { if (!wait) return; const t = window.setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(t); }, [wait]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter an email address like name@halyard.example.");
    // Ask your server to send the link here. Answer the same whether or not the address has an account.
    setWait(30);
    go("sent");
  };
  const title = "text-balance text-2xl font-semibold tracking-tight outline-none";

  return (
    <div className="grid min-h-full grid-rows-[auto_minmax(0,1fr)_auto] bg-paper px-4 text-ink">
      {hideNav ? <span /> : <header className="py-6 font-semibold">Halyard</header>}
      <main className="grid w-full max-w-sm content-center gap-6 justify-self-center py-12">
        {step === "forgot" && (
          <form noValidate onSubmit={send} className="grid gap-6">
            <div className="grid gap-2"><h1 ref={heading} tabIndex={-1} className={title}>Forgot your password?</h1><p className="text-sm text-muted">Enter your email and we send you a link to set a new one.</p></div>
            <Field label="Email" error={error || undefined}><Input type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} /></Field>
            <Button type="submit">Send link</Button>
          </form>
        )}
        {step === "sent" && (
          <div className="grid gap-6">
            <Mark><MailIcon /></Mark>
            <div className="grid gap-2"><h1 ref={heading} tabIndex={-1} className={title}>Check your email</h1><p className="text-sm text-muted">If {email ? <span className="font-medium text-ink-2 [overflow-wrap:anywhere]">{email}</span> : "that address"} has an account, a link and a code are on their way. They work for 30 minutes.</p></div>
            <div className="grid gap-2"><p className="text-sm font-medium">Or enter the code</p><InputOTP length={6} aria-label="Code from the email" onComplete={() => go("reset")} /></div>
            <Button variant="secondary" disabled={wait > 0} onClick={() => setWait(30)}><span className="tabular-nums">{wait > 0 ? `Send again in ${wait} s` : "Send again"}</span></Button>
          </div>
        )}
        {step === "reset" && (
          <form
            noValidate
            className="grid gap-6"
            onSubmit={(e) => { e.preventDefault(); if (password.length < 12) return setError("Use at least 12 characters."); setPassword(""); go("done"); }}
          >
            <div className="grid gap-2"><h1 ref={heading} tabIndex={-1} className={title}>Set a new password</h1><p className="text-sm text-muted">This signs you out on your other devices.</p></div>
            <Field label="New password" hint="At least 12 characters. A few plain words work well." error={error || undefined}><PasswordInput autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} /></Field>
            <Button type="submit">Save password</Button>
          </form>
        )}
        {step === "done" && <div className="grid gap-6"><Mark><CheckIcon /></Mark><div className="grid gap-2"><h1 ref={heading} tabIndex={-1} className={title}>Password changed</h1><p className="text-sm text-muted">You can sign in with the new one now.</p></div><Button onClick={() => go("forgot")}>Go to sign in</Button></div>}
        {step === "expired" && <div className="grid gap-6"><Mark><ClockIcon /></Mark><div className="grid gap-2"><h1 ref={heading} tabIndex={-1} className={title}>This link has expired</h1><p className="text-sm text-muted">Links work once, for 30 minutes. Ask for a new one and use the latest email.</p></div><Button onClick={() => go("forgot")}>Get a new link</Button></div>}
        {(step === "sent" || step === "expired") && <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => go("forgot")}><ArrowLeftIcon className="rtl:rotate-180" /> Use another email</Button>}
      </main>
      {/* Only for this preview: jumps between the pages. Give each its own address in your app. */}
      <footer className="flex justify-center overflow-x-auto py-6"><Segmented aria-label="Page shown" size="sm" value={step === "done" ? "reset" : step} onValueChange={(v) => go(v as Step)} options={steps} /></footer>
    </div>
  );
}
