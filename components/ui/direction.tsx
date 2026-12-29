"use client";

import * as React from "react";
import { Direction as DirectionPrimitive } from "radix-ui";

export type TextDirection = "ltr" | "rtl";

export interface DirectionProviderProps extends Omit<React.ComponentProps<"div">, "dir"> {
  dir: TextDirection;
  /** Also set the direction on the page itself, so dialogs and menus that open outside this element follow it. */
  page?: boolean;
}

/** The reading direction around this component: "ltr" or "rtl". */
export function useDirection(): TextDirection {
  return DirectionPrimitive.useDirection();
}

/** Sets the reading direction for everything inside, including which way the arrow keys move. */
export function DirectionProvider({ dir, page = false, ...props }: DirectionProviderProps) {
  React.useLayoutEffect(() => {
    if (!page) return;
    const html = document.documentElement;
    const before = html.getAttribute("dir");
    html.setAttribute("dir", dir);
    return () => (before === null ? html.removeAttribute("dir") : html.setAttribute("dir", before));
  }, [dir, page]);
  return (
    <DirectionPrimitive.Provider dir={dir}>
      <div dir={dir} {...props} />
    </DirectionPrimitive.Provider>
  );
}
