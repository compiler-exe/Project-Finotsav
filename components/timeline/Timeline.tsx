"use client";

import tradingFloor from "@/public/images/home/trading-floor.png";
import { CutAction } from "../CutAction";
import { ScreenEffects } from "../ScreenEffects";
import { SkipHint } from "../SkipHint";
import { SectionHeading } from "../home/SectionHeading";
import { TintedArt } from "../TintedArt";
import { RunUp } from "./RunUp";
import { type RunState, useRunUp } from "./useRunUp";

/** Not removed during a replay, so keyboard focus stays on the button. */
const replayClasses: Record<RunState, string> = {
  still: "invisible opacity-0",
  playing: "pointer-events-none",
  finished: "",
};

export function Timeline() {
  const { sectionRef, chartRef, backdropRef, state, replay, handleClick } =
    useRunUp();
  const isPlaying = state === "playing";

  return (
    <section
      ref={sectionRef}
      id="timeline"
      onClick={handleClick}
      className={`relative isolate overflow-hidden min-h-svh bg-card pt-[12.6ch] pb-16 cramped:pt-[14.9ch] zoomed:pt-[20ch] lg:pt-[12.8ch] wide:pb-[30px] ${
        // Phones would otherwise flash the whole page when it is tapped.
        isPlaying ? "[-webkit-tap-highlight-color:transparent]" : ""
      }`}
    >
      {/* The tint blends with this layer's own colour, so it needs one. */}
      <div
        ref={backdropRef}
        className="absolute inset-0 -z-10 origin-[20%_70%] bg-card"
      >
        <TintedArt
          image={tradingFloor}
          imageClassName="opacity-35"
          tintClassName="opacity-28"
          preload
        />
      </div>
      <ScreenEffects />
      {isPlaying && <SkipHint />}
      <div
        className={`page-width relative ${
          isPlaying ? "in-data-tight:overflow-y-clip" : ""
        }`}
      >
        <div
          className={`relative z-10 transition-opacity duration-300 ${
            isPlaying ? "in-data-tight:opacity-0" : ""
          }`}
        >
          <SectionHeading as="h1">The run-up</SectionHeading>
        </div>
        <RunUp ref={chartRef} state={state} />
        <div
          // The dates pass through here during the climb.
          className={`relative z-10 mt-10 flex flex-wrap gap-4 text-[18px] font-bold transition-opacity duration-300 lg:text-[20px] wide:absolute wide:top-[92px] wide:mt-0 ${
            isPlaying
              ? "pointer-events-none opacity-0 has-focus-visible:opacity-100"
              : ""
          } ${state === "still" ? "run-wait" : ""}`}
        >
          <CutAction variant="solid" href="/events">
            See the events
          </CutAction>
          <div
            className={`flex transition-opacity duration-300 ${replayClasses[state]}`}
          >
            <CutAction variant="outline" onClick={replay}>
              Explore the story again
            </CutAction>
          </div>
        </div>
      </div>
    </section>
  );
}
