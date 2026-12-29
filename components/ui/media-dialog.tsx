import * as React from "react";
import { XIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { DialogClose, DialogContent } from "./dialog";

export interface MediaDialogContentProps extends React.ComponentProps<typeof DialogContent> {
  /** A picture or video for the top. Give a picture that only decorates an empty alt. */
  media: React.ReactNode;
  /** Shape of the picture, as width / height. */
  ratio?: number;
}

/** A dialog that opens with a picture: for news, a first visit or an offer. Goes inside Dialog like DialogContent. */
export function MediaDialogContent({ media, ratio = 16 / 9, className, children, ...props }: MediaDialogContentProps) {
  return (
    <DialogContent hideClose className={cn("max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0", className)} {...props}>
      <div className="relative">
        <div style={{ aspectRatio: ratio }} className="overflow-hidden bg-paper-2 [&>:is(img,video)]:size-full [&>:is(img,video)]:object-cover">{media}</div>
        <DialogClose aria-label="Close" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <XIcon aria-hidden className="size-4" />
        </DialogClose>
      </div>
      <div className="grid gap-4 p-6">{children}</div>
    </DialogContent>
  );
}
