import * as React from "react";
import { ArrowUpRightIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Accent colour, or the colour of the text around it. */
  tone?: "accent" | "text";
  /** Opens in a new tab, says so to screen readers and shows a small arrow. */
  external?: boolean;
  /** Put the look on your router's own link: <Link asChild><RouterLink to="/docs">Docs</RouterLink></Link>. */
  asChild?: boolean;
}

/** A text link. The underline stays, because colour alone does not reach everyone. */
export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(({ tone = "accent", external, asChild, className, children, ...props }, ref) => {
  const look = cn("rounded-sm font-medium underline decoration-current/40 underline-offset-4 transition-[text-decoration-color] duration-[var(--dur-micro)] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", tone === "accent" ? "text-accent" : "text-inherit", className);
  if (asChild && React.isValidElement<{ className?: string }>(children)) return React.cloneElement(children, { ...props, className: cn(look, children.props.className) });
  return (
    <a ref={ref} className={look} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...props}>
      {children}
      {external && <><ArrowUpRightIcon aria-hidden className="ms-1 inline size-3.5 align-baseline rtl:-scale-x-100" /><span className="sr-only"> (opens in a new tab)</span></>}
    </a>
  );
});
Link.displayName = "Link";
