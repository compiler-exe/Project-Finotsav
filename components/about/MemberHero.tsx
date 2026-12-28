"use client";

import Image from "next/image";
import { type PointerEvent, useRef } from "react";
import { members } from "@/content/members";
import cityArt from "@/public/images/city-art.png";
import { GlitchText } from "../GlitchText";
import { ScreenEffects } from "../ScreenEffects";
import { TintedArt } from "../TintedArt";
import { OVERSCAN } from "./atoms";
import { useMemberSlides } from "./useMemberSlides";

const CUT_PX = 44;
/** Sideways movement that counts as a swipe. */
const SWIPE_PX = 40;

type MemberHeroProps = { title: string; intro: string };

/** The top of the About page: one member after another, made of atoms. */
export function MemberHero({ title, intro }: MemberHeroProps) {
  const { frameRef, canvasRef, slides, move, setIsHeld } = useMemberSlides(
    members.length,
    CUT_PX,
  );
  const { shown, target, named, isChosen, isFlying } = slides;
  const pressRef = useRef<number>(null);
  const current = target ?? shown;
  const next = (shown + 1) % members.length;

  const handlePointerUp = (event: PointerEvent) => {
    if (pressRef.current === null) return;
    const distance = event.clientX - pressRef.current;
    pressRef.current = null;
    if (Math.abs(distance) > SWIPE_PX) move(distance < 0 ? 1 : -1);
  };

  return (
    <section className="relative isolate overflow-hidden">
      <TintedArt image={cityArt} tintClassName="opacity-78" preload />
      <div className="absolute inset-0 -z-10 bg-linear-to-b/srgb from-ink/45 to-ink" />
      <ScreenEffects />
      <div className="page-width grid grid-cols-[minmax(0,1fr)] gap-8 pt-[15.7ch] pb-10 zoomed:pt-[20ch] sideways:grid-cols-[1fr_auto] sideways:gap-x-8 sideways:gap-y-4 sideways:pt-[11ch] sideways:pb-6 sideways:roomy:pt-[8.6ch] tablet:pt-[14.1ch] wide:grid-cols-[1fr_minmax(0,420px)] wide:gap-x-16 wide:gap-y-0">
        {/* The words stay in front of the atoms. */}
        <div className="pointer-events-none relative z-10 wide:self-end wide:pb-10">
          <h1 className="font-heading text-[40px] zoomed:text-[15vw] enlarged:text-[8.4vw] sideways:text-[32px] tablet:text-[clamp(3.5rem,4.72vw,4.25rem)] font-extrabold xl:-ml-1">
            <GlitchText>{title}</GlitchText>
          </h1>
          <p className="mt-3 max-w-[640px] text-[18px] text-soft text-glow-ink md:mt-[17px] md:text-[22px]">
            {intro}
          </p>
        </div>

        <div
          ref={frameRef}
          onPointerDown={(event) => {
            if (event.isPrimary) pressRef.current = event.clientX;
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pressRef.current = null;
          }}
          onPointerEnter={(event) => setIsHeld(event.pointerType === "mouse")}
          onPointerLeave={() => setIsHeld(false)}
          className="relative mx-auto aspect-4/5 w-full max-w-[min(420px,32svh)] min-w-[min(200px,100%)] touch-pan-y touch-pinch-zoom select-none sideways:row-span-2 sideways:w-[46svh] sideways:max-w-none sideways:min-w-0 wide:row-span-2 wide:mr-0 wide:max-w-[min(420px,52svh)]"
        >
          {members.map(({ name, photo }, index) => {
            // The next photo is fetched early, so a change starts at once.
            if (index !== shown && index !== current && index !== next) {
              return null;
            }
            const isVisible = index === shown && !isFlying;
            return (
              <div
                key={index}
                data-member={index}
                aria-hidden={!isVisible}
                className={`cut-corner-[44px] absolute inset-0 ${isVisible ? "" : "opacity-0"}`}
              >
                <Image
                  src={photo}
                  alt={name}
                  fill
                  preload={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  fetchPriority={index === 0 ? "high" : undefined}
                  draggable={false}
                  sizes="(min-width: 640px) 420px, 300px"
                  className="object-cover"
                />
              </div>
            );
          })}
          <canvas
            ref={canvasRef}
            aria-hidden
            style={{
              inset: `${-OVERSCAN * 100}%`,
              width: `${(1 + 2 * OVERSCAN) * 100}%`,
              height: `${(1 + 2 * OVERSCAN) * 100}%`,
            }}
            className="pointer-events-none absolute max-w-none"
          />
        </div>

        {/* Dims the atoms that fly behind the menu. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-32 bg-linear-to-b/srgb from-ink/90 via-ink/70 to-transparent sideways:h-20" />

        {/* The atoms fade out here instead of ending in a straight line. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-10 bg-linear-to-b/srgb from-transparent to-ink sideways:h-6" />

        <div className="relative z-10 mx-auto flex w-full max-w-[420px] md:max-w-none flex-wrap items-end justify-between gap-x-2 gap-y-4 sideways:mx-0 wide:mx-0 wide:max-w-[600px] wide:self-start">
          <div aria-live={isChosen ? "polite" : "off"} className="min-w-0 basis-full md:basis-auto wide:max-xl:basis-full">
            <p
              key={named}
              className="member-name text-[26px] leading-tight font-bold text-lime text-glow-ink md:text-[36px]"
            >
              {members[named].name}
            </p>
            <p className="text-[19px] text-lilac text-glow-ink md:text-[24px]">
              {members[named].role}
            </p>
          </div>
          {members.length > 1 && (
            <div className="flex items-center gap-1 text-[18px] font-bold noscript:hidden">
              <ArrowButton label="Previous member" onClick={() => move(-1)} />
              <p className="min-w-[2.9em] text-center tabular-nums">
                {current + 1} / {members.length}
              </p>
              <ArrowButton
                label="Next member"
                isForward
                onClick={() => move(1)}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type ArrowButtonProps = {
  label: string;
  isForward?: boolean;
  onClick: () => void;
};

function ArrowButton({ label, isForward, onClick }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 cursor-pointer place-items-center bg-wine text-lime transition-colors hover:bg-lime hover:text-ink focus-visible:outline-offset-2"
    >
      <svg
        viewBox="0 0 12 20"
        aria-hidden
        fill="none"
        className={`h-5 ${isForward ? "" : "-scale-x-100"}`}
      >
        <path d="M2 2l8 8-8 8" stroke="currentColor" strokeWidth="3" />
      </svg>
    </button>
  );
}
