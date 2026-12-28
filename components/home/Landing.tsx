"use client";

import Image from "next/image";
import cityBack from "@/public/images/home/city-back.webp";
import cityFront from "@/public/images/home/city-front.webp";
import { CutAction } from "../CutAction";
import { GlitchText } from "../GlitchText";
import { ScreenEffects } from "../ScreenEffects";
import { ART } from "./cityLife";
import { useCityView } from "./useCityView";

/** Every city layer is cropped the same way, so they line up. */
const cropClass = "object-cover max-md:object-[72%]";

/** The whole home page: one screen, with a city to play with behind it. */
export function Landing() {
  const { stageRef, skylineRef, balconyRef, titleRef, canvasRef } =
    useCityView();

  return (
    <section
      ref={stageRef}
      className="landing relative isolate flex flex-1 flex-col overflow-hidden"
    >
      <div className="power-on absolute inset-0 -z-10">
        <div
          ref={skylineRef}
          className="absolute -inset-[12%] will-change-transform"
        >
          <CityLayer image={cityBack} />
          <canvas
            ref={canvasRef}
            width={ART.width}
            height={ART.height}
            aria-hidden
            className={`absolute inset-0 size-full ${cropClass}`}
          />
          {/* A second copy, shown only in thin slices that slip sideways. */}
          <div className="city-tear absolute inset-0 motion-reduce:hidden">
            <CityLayer image={cityBack} />
          </div>
        </div>
        <div
          ref={balconyRef}
          className="absolute -inset-[12%] will-change-transform"
        >
          <CityLayer image={cityFront} />
        </div>
      </div>
      <ScreenEffects />
      {/* Keeps the text readable where the art is cropped on narrow screens. */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r/srgb from-ink/75 to-ink/20 lg:hidden" />

      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b/srgb from-ink/80 to-transparent" />

      <div className="page-width pointer-events-none flex flex-1 flex-col justify-center pt-[12.6ch] pb-9 cramped:pt-[14.9ch] zoomed:pt-[20ch] sideways:pt-[10.6ch] sideways:pb-6 sideways:roomy:pt-[7.9ch] md:pb-12 lg:pt-[11ch] lg:pb-10 [@media(max-height:760px)]:pb-3">
        <div ref={titleRef} className="will-change-transform">
          {/* A wide "0" means enlarged text. The name then grows less, to stay whole. */}
          <h1 className="opening-title -ml-[0.04em] font-heading text-[clamp(2rem,13vw,5.5rem)] md:text-[calc(5.5rem-max(0px,1ch-10.3px)*6)] zoomed:text-[12vw] min-[300px]:cramped:text-[9vw] enlarged:text-[6.4vw] enlarged-tablet:text-[6.4vw] sideways:text-[min(13vw,17svh)] sideways:crowded:text-[min(6vw,17svh)] leading-[1.24] font-extrabold [text-shadow:0.068em_0.054em_0_var(--color-pink)] lg:text-[6.2vw] wide:text-[max(4rem,clamp(5.5rem,10.28vw,9.25rem)-max(0px,1ch-10.3px)*7)]">
            <GlitchText>FINOTSAV</GlitchText>
          </h1>
          <p className="opening-rise mt-1 text-[20px] font-bold text-glow-ink [--delay:1150ms] md:text-[34px]">
            TRADE THE FUTURE. HACK THE MARKET.
          </p>
          <p className="opening-rise mt-1 text-[18px] font-bold text-lime text-glow-ink [--delay:1200ms] md:text-[24px]">
            NIT ROURKELA’S FINANCE FEST
          </p>
          <div className="opening-rise pointer-events-auto mt-8 flex w-fit sideways:mt-4 text-[20px] font-bold [--delay:1300ms] md:text-[26px]">
            <CutAction href="/events" variant="solid">
              SEE THE EVENTS
            </CutAction>
          </div>
        </div>
      </div>
      <p
        aria-hidden
        className="landing-hint pointer-events-none flex items-center justify-center gap-2 pb-4 text-[16px] font-bold text-glow-ink md:text-[18px] [@media(max-height:619px)]:hidden"
      >
        <span className="pointer-coarse:hidden">Scroll to glide in</span>
        <span className="hidden pointer-coarse:inline">
          Swipe up to glide in
        </span>
        <svg viewBox="0 0 12 8" className="landing-hint-arrow w-3.5" fill="none">
          <path d="M1 7l5-5 5 5" stroke="var(--color-lime)" strokeWidth="2" />
        </svg>
      </p>
      <div className="opening-band bg-pink text-[20px] font-bold text-ink [--step-at:190px] min-[90rem]:[--step-at:220px] md:text-[28px] lg:stepped-band lg:text-[clamp(1.25rem,1.95vw,1.75rem)]">
        <div className="page-width flex flex-col gap-1 py-4 lg:min-h-24 lg:flex-row lg:justify-between lg:pt-0 lg:pb-3">
          <p className="lg:pt-[34px]">
            30–31 JAN 2027 <span className="mx-2 max-[374px]:mx-0 md:mx-4">/</span> NIT ROURKELA
          </p>
          <p className="text-wine lg:w-[calc(50%-var(--step-at)-40px)] lg:shrink-0 lg:pt-[18px]">
            SIGN-UP CLOSES 28 DEC
          </p>
        </div>
      </div>
    </section>
  );
}

function CityLayer({ image }: { image: typeof cityBack }) {
  return (
    <Image
      src={image}
      alt=""
      fill
      preload
      fetchPriority="high"
      draggable={false}
      sizes="124vw"
      className={cropClass}
    />
  );
}
