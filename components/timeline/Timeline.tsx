"use client";

import tradingFloor from "@/public/images/home/trading-floor.png";
import { CutAction } from "../CutAction";
import { ScreenEffects } from "../ScreenEffects";
import { SectionHeading } from "../home/SectionHeading";
import { TintedArt } from "../TintedArt";
import { RunUp } from "./RunUp";
import { type RunState, useRunUp } from "./useRunUp";

/** Faded, not removed, during a replay so keyboard focus stays on the button. */
const replayClasses: Record<RunState, string> = {
  still: "invisible opacity-0",
  playing: "pointer-events-none opacity-0",
  finished: "",
};

export function Timeline() {
  const { sectionRef, chartRef, backdropRef, state, replay } = useRunUp();

  return (
    <section
      ref={sectionRef}
      id="timeline"
      className="relative isolate overflow-hidden min-h-svh bg-card pt-32 pb-16 lg:pt-[130px] lg:pb-[30px]"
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
        />
      </div>
      <ScreenEffects />
      <div className="page-width relative">
        <div className="relative z-10">
          <SectionHeading as="h1">The run-up</SectionHeading>
        </div>
        <RunUp ref={chartRef} state={state} />
        <div
          className={`relative z-10 mt-10 w-fit text-[18px] font-bold transition-opacity duration-300 lg:absolute lg:top-[92px] lg:mt-0 lg:text-[20px] ${replayClasses[state]}`}
        >
          <CutAction variant="outline" onClick={replay}>
            Explore the story again
          </CutAction>
        </div>
      </div>
    </section>
  );
}
