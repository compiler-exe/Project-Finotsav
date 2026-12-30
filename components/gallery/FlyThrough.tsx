"use client";

import { type CSSProperties, type Ref, useImperativeHandle } from "react";
import { gallerySlots } from "@/content/gallery";
import { CutAction } from "../CutAction";
import { GlitchText } from "../GlitchText";
import { Backdrop } from "./Backdrop";
import { PERSPECTIVE, totalSteps } from "./flight";
import { PhotoCard } from "./PhotoCard";
import { useFlight } from "./useFlight";

/** Scroll distance between two cards, as a share of the screen height. */
const STEP_HEIGHT = 85;

export type FlyThroughHandle = {
  /** Jumps straight to a photo and puts keyboard focus on its dot. */
  returnTo: (index: number) => void;
};

type FlyThroughProps = {
  title: string;
  intro: string;
  isPaused: boolean;
  onOpen: (index: number) => void;
  /** The title does not fit on the screen, so nobody could read all of it. */
  onNoRoom: (card: number | null) => void;
  ref: Ref<FlyThroughHandle>;
};

export function FlyThrough({
  title,
  intro,
  isPaused,
  onOpen,
  onNoRoom,
  ref,
}: FlyThroughProps) {
  const {
    trackRef,
    stageRef,
    titleRef,
    cardsRef,
    endRef,
    dotsRef,
    backdropRef,
    activeCard,
    goToCard,
    goToStart,
  } = useFlight(gallerySlots.length, isPaused, onNoRoom);

  useImperativeHandle(ref, () => ({
    returnTo: (index) => {
      goToCard(index, "instant");
      const dot = dotsRef.current?.children[index];
      if (dot instanceof HTMLElement) dot.focus({ preventScroll: true });
    },
  }));

  const trackHeight = `${totalSteps(gallerySlots.length) * STEP_HEIGHT + 100}lvh`;

  return (
    <section ref={trackRef} style={{ height: trackHeight }}>
      <div
        ref={stageRef}
        className="sticky top-0 isolate h-lvh overflow-hidden bg-ink"
      >
        <Backdrop ref={backdropRef} />

        <div
          ref={titleRef}
          className="page-width absolute inset-x-0 top-[max(24svh,11.8ch)] cramped:top-[max(24svh,14.9ch)] zoomed:top-[20ch] sideways:top-[11.4ch] sideways:roomy:top-[9.2ch] tablet:top-[max(34svh,11.8ch)]"
        >
          <h1 className="font-heading text-[clamp(2.5rem,8vw,7rem)] zoomed:text-[15vw] enlarged:text-[8.4vw] font-extrabold md:-ml-1">
            <GlitchText>{title}</GlitchText>
          </h1>
          <p className="mt-3 max-w-[26.7em] text-[18px] md:max-w-[21.8em] md:text-[22px]">
            {intro}
          </p>
        </div>

        <ul
          ref={cardsRef}
          className="pointer-events-none absolute inset-0"
          style={{ perspective: `${PERSPECTIVE}px` }}
        >
          {gallerySlots.map((slot, index) => (
            <li
              key={index}
              // Nearer cards sit on top. Hidden until the first frame is drawn.
              style={{ zIndex: gallerySlots.length - index }}
              className="invisible absolute inset-0 grid place-items-center sideways:pb-10 will-change-[transform,opacity]"
            >
              <div
                style={
                  {
                    "--ratio": slot.photo
                      ? slot.photo.image.width / slot.photo.image.height
                      : 4 / 3,
                  } as CSSProperties
                }
                // The fixed part leaves room for the words on a card and the dots.
                className="pointer-events-auto w-[min(76vw,calc(min(44svh,100svh-210px)*var(--ratio)))] md:w-[min(38vw,600px,calc(min(56svh,100svh-230px)*var(--ratio)))] sideways:min-w-[178px]"
              >
                <PhotoCard
                  slot={slot}
                  sizes="(min-width: 768px) 600px, 76vw"
                  photoClassName="sideways:mx-auto sideways:max-h-[calc(100svh-210px)] sideways:w-auto"
                  // The opened photo shows all of a long caption.
                  captionClassName="line-clamp-2 sideways:line-clamp-1"
                  onOpen={() => onOpen(index)}
                />
              </div>
            </li>
          ))}
        </ul>

        <div
          ref={endRef}
          className="invisible absolute inset-0 z-20 flex flex-col items-center justify-center gap-8 px-5 text-center opacity-0"
        >
          <h2 className="font-heading text-[clamp(2rem,7vw,6rem)] font-extrabold">
            End of the roll
          </h2>
          <div className="flex flex-col items-center gap-4 text-[20px] font-bold sideways:flex-row sm:flex-row sm:gap-6 md:text-[26px]">
            <CutAction variant="solid" href="/events">
              See the events
            </CutAction>
            <CutAction variant="outline" onClick={goToStart}>
              Start over
            </CutAction>
          </div>
        </div>

        {/* Stays clear of the address bar on phones. */}
        <div
          ref={dotsRef}
          className="absolute inset-x-0 bottom-[calc(100lvh-100svh+12px)] z-30 flex justify-center px-3"
        >
          {gallerySlots.map(({ tag, photo }, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Photo ${index + 1}: ${photo?.alt ?? tag}`}
              aria-current={index === activeCard ? "true" : undefined}
              onClick={() => goToCard(index)}
              className="group grid h-11 max-w-11 flex-1 cursor-pointer place-items-center focus-visible:-outline-offset-4"
            >
              <span className="relative block size-2.5 rounded-full bg-paper/55 transition-transform forced-colors:bg-[ButtonText] group-hover:scale-125 group-aria-[current]:scale-150">
                <span className="absolute inset-0 rounded-full bg-lime opacity-0 transition-opacity forced-colors:bg-[Highlight] group-aria-[current]:opacity-100" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
