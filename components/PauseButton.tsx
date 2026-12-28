"use client";

import { useEffect } from "react";
import { setMotionPaused, useMotionPaused } from "./motionPause";

/** Stops and restarts the animations that never end, on every page. */
export function PauseButton() {
  const isPaused = useMotionPaused();
  const label = isPaused ? "Play motion" : "Pause motion";

  // The styles that stop the CSS animations look for this.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", isPaused);
  }, [isPaused]);

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setMotionPaused(!isPaused)}
      className="grid size-11 shrink-0 cursor-pointer place-items-center text-paper transition-colors hover:text-lime focus-visible:-outline-offset-4 motion-reduce:hidden noscript:hidden"
    >
      <svg viewBox="0 0 20 20" aria-hidden className="size-5" fill="currentColor">
        <path d={isPaused ? "M5 2v16l13-8z" : "M4 2h4v16H4zM12 2h4v16h-4z"} />
      </svg>
    </button>
  );
}
