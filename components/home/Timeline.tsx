"use client";

import tradingFloor from "@/public/images/home/trading-floor.png";
import { TintedArt } from "../TintedArt";
import { RunUp } from "./RunUp";
import { SectionHeading } from "./SectionHeading";
import { useRunUp } from "./useRunUp";

export function Timeline() {
  const { sectionRef, chartRef, backdropRef, triggerRef, state } = useRunUp();

  return (
    <section
      ref={sectionRef}
      id="timeline"
      className="relative isolate overflow-hidden bg-card py-16 md:py-[70px]"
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
      {/* The climb starts when this point of the section comes into view. */}
      <span
        ref={triggerRef}
        aria-hidden
        className="absolute top-[45%] left-0 size-px lg:top-[80%]"
      />
      <div className="page-width">
        <div className="relative z-10">
          <SectionHeading>The run-up</SectionHeading>
        </div>
        <RunUp ref={chartRef} state={state} />
      </div>
    </section>
  );
}
