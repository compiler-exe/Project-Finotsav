"use client";

import {
  type KeyboardEvent,
  type Ref,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import type { FestEvent } from "@/content/home";
import { inOrder } from "../home/order";
import { ignoreRepeats } from "../ignoreRepeats";

/** Matches the turn of `.flip-card-sides` in globals.css. */
const TURN = { duration: 1000, easing: "cubic-bezier(0.5, 0, 0.3, 1)" };

type EventCardProps = FestEvent & { order: number };

const neverChanges = () => () => {};

/** False in the page as sent, which is all there is without JavaScript. */
const useCanTurn = () =>
  useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );

/** An event's file. "OPEN FILE" turns it around to show the details. */
export function EventCard({
  code,
  colour,
  accent,
  name,
  team,
  entry,
  summary,
  details,
  order,
}: EventCardProps) {
  const canTurn = useCanTurn();
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useRef<HTMLLIElement>(null);
  const sidesRef = useRef<HTMLDivElement>(null);
  const growthRef = useRef<Animation>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const nameId = useId();

  const turn = (toOpen: boolean) => {
    // The side facing away cannot hold focus, so turn first, then move focus.
    const height = sidesRef.current?.offsetHeight;
    flushSync(() => setIsOpen(toOpen));
    // Turned back halfway: its real height only shows once this one stops.
    growthRef.current?.cancel();
    growthRef.current = growFrom(sidesRef.current, height);
    const button = toOpen ? closeRef.current : openRef.current;
    button?.focus({ preventScroll: true });
    showTop(cardRef.current);
  };

  const closeOnEscape = ({ key }: KeyboardEvent) => {
    if (key === "Escape" && isOpen) turn(false);
  };

  return (
    <li
      ref={cardRef}
      // Keeps focus in the card when its text is clicked, so Esc still works.
      tabIndex={-1}
      // Already "shown", so the cards are dealt as the page opens.
      data-reveal="deal"
      data-shown="yes"
      style={inOrder(order)}
      onKeyDown={closeOnEscape}
      className="flip-card scroll-mt-4 outline-none"
    >
      <div ref={sidesRef} data-open={isOpen} className="flip-card-sides">
        <div
          inert={isOpen}
          className={`hover-card card-artifact relative cut-corner-[56px] flex min-w-0 flex-col px-6 pt-6 pb-8 font-bold text-ink md:px-[30px] wide:min-h-[470px] wide:pb-12 ${colour}`}
        >
          <h2 id={`${nameId}-front`}>
            <span className="block font-heading text-[42px] font-extrabold zoomed:text-[9vw] enlarged:text-[7vw] md:text-[clamp(30px,56px-(1ch-10.6px)*3.5,56px)]">
              {code}
            </span>
            <span className="mt-5 block text-[24px] enlarged:text-[6vw] md:mt-9 md:text-[30px] lg:text-[clamp(1.375rem,2.15vw,1.9375rem)]">
              {name[0]}
              <br />
              {name[1]}
            </span>
          </h2>
          <div className="mt-auto pt-12 text-[20px] leading-[1.55] md:text-[26px] lg:text-[clamp(1.125rem,1.8vw,1.625rem)]">
            <p>{team}</p>
            <p>{entry}</p>
          </div>
          <FileButton
            ref={openRef}
            describedBy={`${nameId}-front`}
            className="mt-7 bg-ink text-lime hover:text-paper"
            onClick={() => turn(true)}
          >
            OPEN FILE
          </FileButton>
        </div>

        <div
          inert={canTurn && !isOpen}
          // Below the wide layout, a closed card is only as tall as its front.
          className={`hover-card cut-corner-[56px] flex min-w-0 flex-col bg-card px-6 pb-8 md:px-[30px] lg:max-xl:px-5 ${
            isOpen ? "" : "contain-size wide:contain-none noscript:contain-none"
          }`}
        >
          <div aria-hidden className={`-mx-[30px] h-2.5 ${colour}`} />
          <h2
            id={`${nameId}-back`}
            className={`mt-5 text-[24px] leading-[1.15] font-bold enlarged:text-[6vw] md:text-[28px] lg:text-[clamp(1.25rem,1.9vw,1.75rem)] ${accent}`}
          >
            {name[0]}
            <br />
            {name[1]}
          </h2>
          <p
            id={`${nameId}-summary`}
            className="mt-2.5 text-[17px] leading-[1.35] text-soft"
          >
            {summary}
          </p>
          <dl
            id={`${nameId}-details`}
            className="mt-4 mb-6 flex flex-col gap-1.5 text-[17px] leading-[1.3]"
          >
            {details.map(({ label, value }) => (
              <div key={label} className="flex flex-wrap gap-x-3">
                <dt className={`w-[11.8ch] max-w-full text-[15px] leading-[1.47] font-bold uppercase ${accent}`}>
                  {label}
                </dt>
                <dd className="min-w-[11ch] flex-1">{value}</dd>
              </div>
            ))}
          </dl>
          <FileButton
            ref={closeRef}
            // Focus lands here, past the details, so they are read out too.
            describedBy={`${nameId}-back ${nameId}-summary ${nameId}-details`}
            className={`mt-auto text-ink hover:bg-paper focus-visible:outline-ink ${colour}`}
            onClick={() => turn(false)}
          >
            CLOSE FILE
          </FileButton>
        </div>
      </div>
    </li>
  );
}

/** The details are taller than the front, so the card grows as it turns. */
const growFrom = (sides: HTMLElement | null, height?: number) => {
  if (!sides || !height || sides.offsetHeight === height) return null;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  // Both sides then follow the card's height, and not the other way round.
  const gridTemplateRows = "minmax(0, 1fr)";
  return sides.animate(
    [
      { height: `${height}px`, gridTemplateRows },
      { height: `${sides.offsetHeight}px`, gridTemplateRows },
    ],
    TURN,
  );
};

/** A card can be taller than the screen, so start reading it from the top. */
const showTop = (card: HTMLElement | null) => {
  if (!card || card.getBoundingClientRect().top >= 0) return;
  const isMotionReduced = matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  card.scrollIntoView({ behavior: isMotionReduced ? "instant" : "smooth" });
};

type FileButtonProps = {
  children: string;
  /** The ids of what tells it apart, as every card has the same buttons. */
  describedBy: string;
  className: string;
  onClick: () => void;
  ref: Ref<HTMLButtonElement>;
};

function FileButton({
  children,
  describedBy,
  className,
  onClick,
  ref,
}: FileButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-describedby={describedBy}
      onClick={onClick}
      onKeyDown={ignoreRepeats}
      className={`cut-corner-[15px] cursor-pointer self-start py-3 pr-12 pl-[22px] text-[20px] font-bold transition-colors focus-visible:-outline-offset-6 noscript:hidden md:text-[24px] ${className}`}
    >
      {children}
    </button>
  );
}
