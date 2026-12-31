"use client";

import * as React from "react";
import { BookmarkIcon, HeartIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "./button";

interface PressProps extends Omit<ButtonProps, "asChild" | "children" | "onChange" | "value"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  /** Return a promise and a failed save puts the button back. */
  onPressedChange?: (pressed: boolean) => void | Promise<unknown>;
}

function usePress({ pressed, defaultPressed = false, onPressedChange }: Pick<PressProps, "pressed" | "defaultPressed" | "onPressedChange">) {
  const [own, setOwn] = React.useState(defaultPressed);
  const last = React.useRef(0);
  const on = pressed ?? own;
  const press = async () => {
    const turn = ++last.current;
    setOwn(!on);
    try { await onPressedChange?.(!on); } catch { if (turn === last.current) setOwn(on); }
  };
  return [on, press] as const;
}

export interface LikeButtonProps extends PressProps {
  /** Likes from everyone else, so without this person's own. */
  count?: number;
  /** What is liked, such as "this photo". */
  label?: string;
  format?: (n: number) => string;
}

/** A heart with a count. It answers at once, and goes back if saving fails. */
export function LikeButton({ count, label = "this", format = (n) => n.toLocaleString(), pressed, defaultPressed, onPressedChange, variant = "ghost", size, className, ...props }: LikeButtonProps) {
  const [on, press] = usePress({ pressed, defaultPressed, onPressedChange });
  const total = count === undefined ? null : count + Number(on);
  return (
    <Button type="button" variant={variant} size={size ?? (total === null ? "icon" : "md")} aria-pressed={on} aria-label={total === null ? `Like ${label}` : `Like ${label}, ${format(total)} ${total === 1 ? "like" : "likes"}`} className={cn("tabular-nums", className)} {...props} onClick={press}>
      <HeartIcon className={cn("transition-transform duration-[var(--dur-spring)] ease-[var(--spring-bounce)] motion-reduce:transition-none", on && "scale-110 fill-current text-danger")} />
      {total !== null && format(total)}
    </Button>
  );
}

export interface BookmarkButtonProps extends PressProps {
  /** What is saved, such as "this article". */
  label?: string;
  /** Shows Save or Saved beside the icon. */
  text?: boolean;
}

/** Saves something for later. */
export function BookmarkButton({ label = "this", text, pressed, defaultPressed, onPressedChange, variant = "ghost", size, ...props }: BookmarkButtonProps) {
  const [on, press] = usePress({ pressed, defaultPressed, onPressedChange });
  return (
    <Button type="button" variant={variant} size={size ?? (text ? "md" : "icon")} aria-pressed={on} aria-label={`Save ${label}`} {...props} onClick={press}>
      <BookmarkIcon className={cn(on && "fill-current text-accent")} />
      {text && (on ? "Saved" : "Save")}
    </Button>
  );
}
