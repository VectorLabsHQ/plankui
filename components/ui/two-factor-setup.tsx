"use client";

import * as React from "react";
import { CheckCircleIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { CopyButton } from "./copy-button";
import { InputOTP } from "./input-otp";

export interface TwoFactorSetupProps {
  /** The QR code from your server, as an image or SVG. */
  qr: React.ReactNode;
  /** The same secret as text, for people who cannot scan. */
  secret: string;
  /** Checks the six-digit code. Return the recovery codes, or throw an Error to show its message. */
  onVerify: (code: string) => Promise<string[]> | string[];
  /** Called after the recovery codes are saved. */
  onDone?: () => void;
  className?: string;
}

/** Two-step sign-in in three steps: scan, check a code, save the recovery codes. */
export function TwoFactorSetup({ qr, secret, onVerify, onDone, className }: TwoFactorSetupProps) {
  const [step, setStep] = React.useState<"scan" | "codes" | "done">("scan");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [busy, setBusy] = React.useState(false);
  const [codes, setCodes] = React.useState<string[]>([]);
  const [saved, setSaved] = React.useState(false);
  const head = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const id = React.useId();
  React.useEffect(() => { if (moved.current) head.current?.focus(); }, [step]);
  const go = (s: typeof step) => { moved.current = true; setStep(s); };

  const verify = async (value: string) => {
    if (busy) return;
    if (value.length < 6) return setError("Enter all six digits.");
    setBusy(true);
    setError(undefined);
    try {
      setCodes(await onVerify(value));
      go("codes");
    } catch (e) {
      setCode("");
      setError(e instanceof Error && e.message ? e.message : "That code did not work. Try the next one your app shows.");
    } finally {
      setBusy(false);
    }
  };

  const title = { scan: "Set up two-step sign-in", codes: "Save your recovery codes", done: "Two-step sign-in is on" }[step];
  return (
    <section aria-labelledby={id} className={cn("vx-glass grid w-full max-w-md grid-cols-1 gap-6 rounded-panel border border-card-border bg-card p-6 text-sm text-ink shadow-card", className)}>
      <div className="grid grid-cols-1 gap-2">
        {step === "done" && <CheckCircleIcon aria-hidden className="vx-check size-8 text-success" />}
        <h3 id={id} ref={head} tabIndex={-1} className="text-lg font-semibold outline-none">{title}</h3>
        <p className="text-muted">
          {step === "scan" ? "Scan this with an authenticator app, then enter the code it shows." : step === "codes" ? "Each code signs you in once if you lose your phone. You will not see them again." : "You will be asked for a code when you sign in on a new device."}
        </p>
      </div>
      {step === "scan" && (
        <form noValidate className="grid grid-cols-1 gap-6" onSubmit={(e) => { e.preventDefault(); void verify(code); }}>
          <div className="flex flex-wrap items-center gap-4">
            {/* Scanners need dark on light, so the plate stays white in dark mode. */}
            <div className="grid size-36 shrink-0 place-items-center rounded-card border border-rule bg-white p-3 text-black [&>*]:size-full">{qr}</div>
            <div className="grid min-w-0 flex-1 basis-40 gap-2">
              <p className="text-muted">Cannot scan it? Type this key instead.</p>
              <p className="flex items-center gap-2"><code className="min-w-0 break-all font-mono text-xs leading-5">{secret}</code><CopyButton value={secret.replaceAll(" ", "")} /></p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <InputOTP length={6} value={code} onChange={(v) => { setCode(v); setError(undefined); }} invalid={!!error} onComplete={verify} disabled={busy} aria-label="Six-digit code" />
            <p role="alert" className={cn("text-danger", !error && "sr-only")}>{error}</p>
          </div>
          <Button type="submit" loading={busy}>Check code</Button>
        </form>
      )}
      {step === "codes" && (
        <div className="grid gap-4">
          <ul aria-label="Recovery codes" className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-card bg-paper-2 p-4 font-mono text-sm tabular-nums">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
          <p className="flex items-center gap-2 text-muted">Copy all <CopyButton value={codes.join("\n")} /></p>
          <label className="flex min-h-8 items-center gap-3"><Checkbox checked={saved} onCheckedChange={(v) => setSaved(v === true)} />I have saved these codes</label>
          <Button disabled={!saved} onClick={() => { go("done"); onDone?.(); }}>Finish</Button>
        </div>
      )}
    </section>
  );
}
