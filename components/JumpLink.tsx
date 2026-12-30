"use client";

import type { ComponentProps, MouseEvent } from "react";

type JumpLinkProps = ComponentProps<"a"> & { href: `#${string}` };

/**
 * Leads to a place on the same page. The history entry of a plain "#" link is
 * one that Next.js ignores, so Back would leave the wrong page on screen. Its
 * own Link would leave keyboard focus behind.
 */
export function JumpLink({ href, ...props }: JumpLinkProps) {
  const jump = (event: MouseEvent) => {
    const target = document.getElementById(href.slice(1));
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    if (!target || opensElsewhere) return;
    event.preventDefault();
    if (location.hash !== href) history.pushState(null, "", href);
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  };
  return <a {...props} href={href} onClick={jump} />;
}
