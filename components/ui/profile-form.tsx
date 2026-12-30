"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { AvatarUpload } from "./avatar-upload";
import { Button } from "./button";
import { Form, FormField, useFormState, type FormErrors } from "./form";
import { Input } from "./input";
import { Textarea } from "./textarea";

export interface Profile {
  name: string;
  username: string;
  email: string;
  bio?: string;
  website?: string;
  photo?: string;
}

export interface ProfileFormProps {
  profile: Profile;
  /** Save it. `photo` is a new file, null when the picture was removed, and left out when it did not change. */
  onSave: (profile: Omit<Profile, "photo">, photo?: File | null) => void | FormErrors | Promise<void | FormErrors>;
  /** Shown before the username, such as "halyard.example/". */
  usernamePrefix?: string;
  bioLimit?: number;
  className?: string;
}

function Save({ dirty, saved, onReset }: { dirty: boolean; saved: boolean; onReset: () => void }) {
  const { busy } = useFormState();
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-rule pt-4">
      <p role="status" className="me-auto text-sm text-muted">{saved && !dirty ? "Saved" : dirty ? "You have unsaved changes" : ""}</p>
      <Button type="button" variant="ghost" disabled={!dirty || busy} onClick={onReset}>Undo changes</Button>
      <Button type="submit" disabled={!dirty} loading={busy}>Save</Button>
    </div>
  );
}

/** Picture, name, username, email and a short text about a person. Save stays off until something changes. */
export function ProfileForm({ profile, onSave, usernamePrefix, bioLimit = 160, className }: ProfileFormProps) {
  const [photo, setPhoto] = React.useState<File | null | undefined>();
  const [typed, setTyped] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [round, setRound] = React.useState(0);
  const [bio, setBio] = React.useState(profile.bio ?? "");
  const dirty = typed || photo !== undefined;
  const reset = () => { setTyped(false); setPhoto(undefined); setBio(profile.bio ?? ""); setRound(round + 1); };
  return (
    <section className={cn("vx-glass w-full rounded-panel border border-card-border bg-card p-6 text-ink shadow-card", className)}>
      <Form
        // A new key puts every field back to the saved profile.
        key={round}
        rules={{
          name: (v) => !v.trim() && "Enter your name.",
          username: (v) => !/^[a-z0-9_-]{3,20}$/i.test(v) && "Use 3 to 20 letters, numbers, dashes or underscores.",
          email: (v) => !/^\S+@\S+\.\S+$/.test(v) && "Enter an email address with an @.",
          website: (v) => !!v && !/^https?:\/\/\S+\.\S+$/.test(v) && "Start with https://",
          bio: (v) => v.length > bioLimit && `Use ${bioLimit} characters or fewer.`,
        }}
        onChange={() => { setTyped(true); setSaved(false); }}
        onSubmit={async (v) => {
          const wrong = await onSave({ name: String(v.name).trim(), username: String(v.username), email: String(v.email), bio: String(v.bio), website: String(v.website) }, photo);
          if (wrong && Object.keys(wrong).length) return wrong;
          setTyped(false);
          setPhoto(undefined);
          setSaved(true);
        }}
      >
        <AvatarUpload src={profile.photo} fallback={profile.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()} onFileChange={(f) => { setPhoto(f); setSaved(false); }} />
        <div className="@container">
          <div className="grid gap-6 @md:grid-cols-2">
            <FormField name="name" label="Name"><Input defaultValue={profile.name} autoComplete="name" /></FormField>
            <FormField name="username" label="Username" hint={usernamePrefix ? `Your page is ${usernamePrefix}your-username` : undefined}><Input defaultValue={profile.username} autoComplete="username" spellCheck={false} /></FormField>
            <FormField name="email" label="Email" hint="We send a link to a new address before it changes."><Input type="email" defaultValue={profile.email} autoComplete="email" /></FormField>
            <FormField name="website" label="Website"><Input type="url" defaultValue={profile.website} autoComplete="url" placeholder="https://" /></FormField>
            <FormField name="bio" label="About you" hint={`${bio.length} of ${bioLimit} characters`} className="@md:col-span-2"><Textarea rows={3} defaultValue={profile.bio} onChange={(e) => setBio(e.target.value)} /></FormField>
          </div>
        </div>
        <Save dirty={dirty} saved={saved} onReset={reset} />
      </Form>
    </section>
  );
}
