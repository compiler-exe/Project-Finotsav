"use client";

import { useLayoutEffect, useRef } from "react";
import { InlineScript } from "../InlineScript";
import { isMotionPaused, PAUSED, STORAGE_KEY } from "../motionPause";
import { SkipHint } from "../SkipHint";
import { setCityCovered } from "./cityCover";
import { playMarketOpen } from "./marketOpen";

const ID = "opening";
/** Kept for this browser tab only, as the privacy policy describes. */
const SEEN_KEY = "opening";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** The page is shown anyway if the animation has not started by then. */
const GIVE_UP_MS = 3000;
/** Scrolling with shorter pauses than this is one and the same movement. */
const SCROLL_PAUSE_MS = 200;
/** After this long, a scroll is no longer the glide of a skipping flick. */
const LONGEST_GLIDE_MS = 1500;
/** The click of a tap follows this soon after the finger lifts. */
const CLICK_WAIT_MS = 80;

/**
 * Covers the page before it is first shown, so it does not flash by. Until the
 * animation starts, anything the visitor does opens the page for good. Without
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
  const giveUp = () => {
    for (const type of types) removeEventListener(type, giveUp);
    clearTimeout(timer);
    if ("started" in cover.dataset) return;
    cover.hidden = true;
    try { sessionStorage.setItem("${SEEN_KEY}", "seen"); } catch {}
  };
  const types = ["click", "keydown", "wheel", "touchmove"];
  for (const type of types) addEventListener(type, giveUp, { passive: true });
  const timer = setTimeout(giveUp, ${GIVE_UP_MS});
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
    delete cover.dataset.revealed;
    delete cover.dataset.skipped;
    setCityCovered(true);

    const listeners = new AbortController();
    const scrolling = new AbortController();
    const { signal } = listeners;
    /** Fingers and mouse buttons that went down on the cover. */
    let presses = 0;
    let endedAt: number | null = null;
    let lastScroll = -Infinity;

    // Stays, unseen, under a finger. Its tap would land on the page otherwise.
    const uncover = () => {
      if (endedAt === null || presses) return;
      cover.hidden = true;
      listeners.abort();
    };
    const show = playMarketOpen(canvas, {
      onReveal: () => {
        cover.dataset.revealed = "";
        setCityCovered(false);
      },
      onEnd: () => {
        rememberSeen();
        endedAt = performance.now();
        uncover();
      },
    });
    const skip = () => {
      if (endedAt !== null) return;
      rememberSeen();
      cover.dataset.skipped = "";
      show.skip();
    };

    const handlePress = (event: PointerEvent) => {
      skip();
      // A right click opens a menu, which can swallow its release.
      if (event.button) return;
      presses++;
      cover.setPointerCapture(event.pointerId);
    };
    const handleRelease = () => {
      setTimeout(() => {
        presses--;
        uncover();
      }, CLICK_WAIT_MS);
    };
    // This scroll only skips. The city below must not glide away as well.
    const handleWheel = (event: WheelEvent) => {
      // When it was scrolled, as a busy phone or laptop may report it late.
      const now = event.timeStamp;
      const isGlide =
        now - lastScroll < SCROLL_PAUSE_MS &&
        now - (endedAt ?? now) < LONGEST_GLIDE_MS;
      if (endedAt !== null && !isGlide) {
        scrolling.abort();
        return;
      }
      lastScroll = now;
      event.preventDefault();
      event.stopImmediatePropagation();
      skip();
    };
    cover.addEventListener("pointerdown", handlePress, { signal });
    // Follows every release, also one outside the window or a cancelled touch.
    cover.addEventListener("lostpointercapture", handleRelease, { signal });
    window.addEventListener("keydown", skip, { signal });
    window.addEventListener("wheel", handleWheel, {
      signal: scrolling.signal,
      passive: false,
      capture: true,
    });
    return () => {
      listeners.abort();
      scrolling.abort();
      show.stop();
      setCityCovered(false);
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
        <SkipHint />
      </div>
      <InlineScript code={coverCode} />
    </>
  );
}
