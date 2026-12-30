"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Button } from "./button";

export interface AvatarUploadProps {
  /** The picture people have now. */
  src?: string;
  /** Initials for when there is no picture. */
  fallback: string;
  /** The new picture, or null when it was removed. */
  onFileChange?: (file: File | null) => void;
  /** Largest file in megabytes. */
  maxSize?: number;
  /** File types, as an accept list. */
  accept?: string;
  name?: string;
  className?: string;
}

/** A profile picture people can change, drop a file on, or remove. Shows the new one at once. */
export function AvatarUpload({ src, fallback, onFileChange, maxSize = 5, accept = "image/png,image/jpeg,image/webp", name, className }: AvatarUploadProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const [shown, setShown] = React.useState(src);
  const [error, setError] = React.useState("");
  const [over, setOver] = React.useState(false);
  const made = React.useRef<string | null>(null);
  const id = React.useId();
  React.useEffect(() => setShown(src), [src]);
  React.useEffect(() => () => { if (made.current) URL.revokeObjectURL(made.current); }, []);

  const types = accept.split(",").map((t) => t.trim());
  const take = (file?: File) => {
    if (!file) return;
    const wrong = !types.some((t) => t === file.type || (t.endsWith("/*") && file.type.startsWith(t.slice(0, -1))))
      ? `Use a ${types.map((t) => t.split("/")[1].replace("jpeg", "jpg").replace("*", "picture")).join(", ")} file.`
      : file.size > maxSize * 1048576 ? `That file is over ${maxSize} MB. Pick a smaller one.` : "";
    setError(wrong);
    if (wrong) return;
    if (made.current) URL.revokeObjectURL(made.current);
    made.current = URL.createObjectURL(file);
    setShown(made.current);
    onFileChange?.(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
      className={cn("flex items-center gap-4 rounded-card", over && "outline-2 outline-offset-8 outline-dashed outline-accent", className)}
    >
      <Avatar src={shown} fallback={fallback} size="lg" className="size-16" />
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" aria-describedby={`${id}-note`} onClick={() => input.current?.click()}>{shown ? "Change picture" : "Add a picture"}</Button>
          {shown && <Button type="button" size="sm" variant="ghost" onClick={() => { setShown(undefined); setError(""); if (input.current) input.current.value = ""; onFileChange?.(null); }}>Remove</Button>}
        </div>
        <p id={`${id}-note`} role={error ? "alert" : undefined} className={cn("text-xs", error ? "text-danger-wash-ink" : "text-muted")}>{error || `Square works best. Up to ${maxSize} MB.`}</p>
        <input ref={input} type="file" accept={accept} name={name} hidden aria-label="Profile picture" onChange={(e) => take(e.target.files?.[0])} />
      </div>
    </div>
  );
}
