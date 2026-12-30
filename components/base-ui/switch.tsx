import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@/lib/cn";

export const Switch = React.forwardRef<
  HTMLElement,
  Omit<React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>, "className"> & { className?: string; size?: "sm" | "md" }
>(({ className, size = "md", ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "group/switch peer inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent p-1",
      "bg-[color:var(--track-off)] shadow-[inset_0_1px_2px_oklch(0%_0_0/calc(var(--sh-a)*1.2))] transition-[background-color,box-shadow] duration-[var(--dur-short)]",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "data-[checked]:bg-accent data-[checked]:[background-image:var(--control-on-image)] data-[checked]:shadow-[var(--elev-control-on)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
      size === "md" ? "h-6 w-[42px]" : "relative h-4 w-7 after:absolute after:-inset-1 after:content-['']",
      className,
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none grid place-items-center rounded-full bg-key-face [background-image:var(--thumb-image)] shadow-[var(--elev-thumb)]",
        "transition-[translate,width] duration-[var(--dur-spring)] ease-[var(--spring)] data-[unchecked]:translate-x-0",
        size === "md" ? "size-[18px] data-[checked]:translate-x-[calc(18px*var(--vx-dir,1))] group-active/switch:w-[22px] group-active/switch:data-[checked]:translate-x-[calc(14px*var(--vx-dir,1))]" : "size-2.5 data-[checked]:translate-x-[calc(12px*var(--vx-dir,1))] group-active/switch:w-3 group-active/switch:data-[checked]:translate-x-[calc(10px*var(--vx-dir,1))]",
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";
