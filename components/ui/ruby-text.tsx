import * as React from "react";
import { cn } from "@/lib/cn";

/** A piece of text on its own, or with its reading: ["東京", "とうきょう"]. */
export type RubyPart = string | readonly [text: string, reading: string];

export interface RubyTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  parts: RubyPart[];
  /** Hide the readings, for people who know them. The line keeps its height. */
  hidden?: boolean;
  /** Put the readings under the text. */
  under?: boolean;
  /** Language of the text, such as "ja", "zh-Hant" or "zh-Hans". Picks the right letterforms and voice. */
  lang: string;
}

/** Japanese or Chinese text with small readings over it, such as furigana, bopomofo or pinyin. */
export function RubyText({ parts, hidden = false, under = false, lang, className, ...props }: RubyTextProps) {
  return (
    <span lang={lang} className={cn("leading-loose", under ? "[ruby-position:under]" : "[ruby-position:over]", className)} {...props}>
      {parts.map((p, i) => typeof p === "string" ? p : (
        <ruby key={i}>{p[0]}<rp>(</rp><rt aria-hidden={hidden || undefined} className={cn("select-none text-[0.55em] font-normal text-muted", hidden && "opacity-0")}>{p[1]}</rt><rp>)</rp></ruby>
      ))}
    </span>
  );
}
