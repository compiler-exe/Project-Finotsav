"use client";

import { useLayoutEffect, useRef } from "react";
import { InlineScript } from "../InlineScript";
import { isMotionPaused, PAUSED, STORAGE_KEY } from "../motionPause";
import { playMarketOpen } from "./marketOpen";

const ID = "opening";
/** Kept for this browser tab only, as the privacy policy describes. */
const SEEN_KEY = "opening";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** The page is shown anyway if the animation has not started by then. */
const GIVE_UP_MS = 6000;

/**
 * Covers the page before it is first shown, so it does not flash by. Without
 * JavaScript this never runs and the page simply opens.
 */
const coverCode = `(() => {
  const cover = document.getElementById("${ID}");
  try {
    if (sessionStorage.getItem("${SEEN_KEY}")) return;
    if (sessionStorage.getItem("${STORAGE_KEY}") === "${PAUSED}") return;
  } catch { return; }
  if (matchMedia("${REDUCED_MOTION}").matches) return;
  cover.hidden = false;
  setTimeout(() => { if (!("started" in cover.dataset)) cover.hidden = true; }, ${GIVE_UP_MS});
})()`;

/** Where storage is refused it would play on every visit, so it never does. */
const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true;
  }
};

const rememberSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, "seen");
  } catch {}
};

/**
 * The market opens: prices stream in, the chart breaks out of the screen and
 * the visitor flies through the name into the city. Plays once per tab, and
 * any tap, key or scroll skips it. Has to come right before the landing page,
 * which waits for it in CSS.
 */
export function Opening() {
  const coverRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const cover = coverRef.current;
    const canvas = canvasRef.current;
    if (!cover || !canvas) return;
    if (wasSeen() || isMotionPaused() || matchMedia(REDUCED_MOTION).matches) {
      cover.hidden = true;
      return;
    }
    cover.hidden = false;
    cover.dataset.started = "";

    const listeners = new AbortController();
    const show = playMarketOpen(canvas, {
      onReveal: () => {
        cover.dataset.revealed = "";
      },
      onEnd: () => {
        rememberSeen();
        cover.hidden = true;
        listeners.abort();
      },
    });

    const { signal } = listeners;
    const handleWheel = (event: WheelEvent) => {
      // This scroll only skips. The city below must not glide away as well.
      event.preventDefault();
      event.stopImmediatePropagation();
      show.skip();
    };
    cover.addEventListener("pointerdown", show.skip, { signal });
    window.addEventListener("keydown", show.skip, { signal });
    window.addEventListener("wheel", handleWheel, {
      signal,
      passive: false,
      capture: true,
    });
    return () => {
      listeners.abort();
      show.stop();
    };
  }, []);

  return (
    <>
      <div
        ref={coverRef}
        id={ID}
        hidden
        // The script below may have uncovered it before React arrives.
        suppressHydrationWarning
        aria-hidden
        className="opening fixed inset-0 z-60 touch-none"
      >
        <canvas ref={canvasRef} className="size-full font-heading" />
      </div>
      <InlineScript code={coverCode} />
    </>
  );
}
