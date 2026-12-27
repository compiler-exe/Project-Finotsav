"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Plays the animation named in each `data-reveal` inside it, once, when that
 * element scrolls into view. Only elements still off screen are hidden first,
 * so everything shows if this never runs or motion is reduced.
 */
export function RevealOnScroll({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!(target instanceof HTMLElement)) continue;
          if (!isIntersecting) {
            target.dataset.shown = "no";
            continue;
          }
          if (target.dataset.shown === "no") target.dataset.shown = "yes";
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    root
      .querySelectorAll('[data-reveal]:not([data-shown="yes"])')
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
