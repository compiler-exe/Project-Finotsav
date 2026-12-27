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

      <div className="page-width pointer-events-none flex flex-1 flex-col justify-center pt-32 pb-12 lg:pt-28 lg:pb-10">
        <div ref={titleRef} className="will-change-transform">
          <h1 className="opening-title -ml-[0.04em] font-heading text-[clamp(2.5rem,13.4vw,5.5rem)] leading-[1.24] font-extrabold [text-shadow:0.068em_0.054em_0_var(--color-pink)] lg:text-[clamp(5.5rem,10.28vw,9.25rem)]">
            <GlitchText>FINOTSAV</GlitchText>
          </h1>
          <p className="opening-rise mt-1 text-[20px] font-bold [--delay:1150ms] md:text-[34px]">
            TRADE THE FUTURE. HACK THE MARKET.
          </p>
          <div className="opening-rise pointer-events-auto mt-8 flex w-max text-[20px] font-bold [--delay:1300ms] md:text-[26px]">
            <CutAction href="/events" variant="solid">
              SEE THE EVENTS
            </CutAction>
          </div>
        </div>
      </div>
      <div className="opening-band bg-pink text-[20px] font-bold text-ink [--step-at:220px] md:text-[28px] lg:stepped-band lg:text-[clamp(1.25rem,1.95vw,1.75rem)]">
        <div className="page-width flex flex-col gap-1 py-4 lg:h-24 lg:flex-row lg:justify-between lg:py-0">
          <p className="lg:pt-[34px]">
            30–31 JAN 2027 <span className="mx-2 md:mx-4">/</span> NIT ROURKELA
          </p>
          <p className="text-wine lg:w-[calc(50%-260px)] lg:pt-[18px] lg:whitespace-nowrap">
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
      draggable={false}
      sizes="124vw"
      className={cropClass}
    />
  );
}
