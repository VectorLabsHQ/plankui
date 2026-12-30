"use client";

import * as React from "react";
import { Input, type InputProps } from "./input";

/** In a mask, # is a digit, A is a letter and * is either. Everything else is typed for people. */
const slots: Record<string, RegExp> = { "#": /\d/, A: /[a-z]/i, "*": /[a-z\d]/i };

/** Only what people typed, without the mask's own characters. */
export function unmask(text: string, mask: string) {
  let out = "";
  let i = 0;
  for (const m of mask) {
    if (i >= text.length) break;
    if (!slots[m]) { if (text[i] === m) i++; continue; }
    while (i < text.length && !slots[m].test(text[i])) i++;
    if (i < text.length) out += text[i++];
  }
  return out;
}

/** Puts the mask around what people typed. Its own characters appear once something follows them. */
export function applyMask(raw: string, mask: string) {
  let out = "";
  let wait = "";
  let i = 0;
  for (const m of mask) {
    if (i >= raw.length) break;
    if (slots[m]) { out += wait + raw[i++]; wait = ""; } else wait += m;
  }
  return out;
}

export interface MaskedInputProps extends Omit<InputProps, "value" | "defaultValue"> {
  /** Such as "##/##/####" or "AA-####". */
  mask: string;
  value?: string;
  defaultValue?: string;
  /** The text as shown, the characters people typed, and whether the mask is full. */
  onValueChange?: (value: string, raw: string, complete: boolean) => void;
}

/** A field that adds the slashes, spaces and dashes of a fixed pattern while people type or paste. */
export const MaskedInput = React.forwardRef<HTMLInputElement, MaskedInputProps>(
  ({ mask, value, defaultValue = "", onValueChange, onChange, ...props }, ref) => {
    const inner = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inner.current!);
    const [own, setOwn] = React.useState(defaultValue);
    const raw = unmask(value ?? own, mask);
    const caret = React.useRef<number | null>(null);
    const full = [...mask].filter((m) => slots[m]).length;

    // Formatting moves the caret to the end, so put it back after the same character.
    React.useLayoutEffect(() => {
      if (caret.current === null || document.activeElement !== inner.current) return;
      const at = caret.current ? applyMask(raw.slice(0, caret.current), mask).length : 0;
      inner.current!.setSelectionRange(at, at);
      caret.current = null;
    });

    return (
      <Input
        ref={inner}
        autoComplete="off"
        inputMode={/[A*]/.test(mask) ? "text" : "numeric"}
        placeholder={mask.replace(/[#A*]/g, "_")}
        {...props}
        value={applyMask(raw, mask)}
        onChange={(e) => {
          const text = e.target.value;
          let before = unmask(text.slice(0, e.target.selectionStart ?? text.length), mask).length;
          let next = unmask(text, mask);
          // Backspace on a slash or dash: take the character before it instead.
          if (next === raw && text.length < applyMask(raw, mask).length && before > 0) {
            next = next.slice(0, before - 1) + next.slice(before);
            before--;
          }
          caret.current = before;
          const shown = applyMask(next, mask);
          setOwn(shown);
          onChange?.(e);
          onValueChange?.(shown, next, next.length === full);
        }}
      />
    );
  },
);
MaskedInput.displayName = "MaskedInput";
