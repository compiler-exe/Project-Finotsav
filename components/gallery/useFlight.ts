import { useCallback, useEffect, useRef, useState } from "react";
import type { BackdropHandle } from "./Backdrop";
import {
  cardAtStep,
  cardPose,
  clamp,
  crowdedOpacity,
  endOpacity,
  stepForCard,
  titleOpacity,
  totalSteps,
} from "./flight";

const isMotionReduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** This long without scrolling means a jump has ended. */
const SCROLL_IDLE_MS = 150;

/** Invisible elements must not catch clicks or keyboard focus. */
const setOpacity = (element: HTMLElement, opacity: number) => {
  element.style.opacity = opacity.toFixed(3);
  const visibility = opacity > 0.01 ? "visible" : "hidden";
  if (element.style.visibility !== visibility) {
    element.style.visibility = visibility;
  }
};

/**
 * Ties the stage to the scroll position. Styles are written straight to the
 * elements, so React only re-renders when a different card comes into focus.
 * `onNoRoom` is called when the title is too tall for the screen, with the card
 * that was in focus.
 */
export function useFlight(
  cards: number,
  isPaused: boolean,
  onNoRoom: (card: number | null) => void,
) {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<BackdropHandle>(null);
  /** Where a smooth jump is heading, so quick key presses add up. */
  const headingTo = useRef<number | null>(null);
  const [activeCard, setActiveCard] = useState<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    let frame = 0;
    let trackTop = 0;
    let distance = 1;
    let viewport = { width: 0, height: 0 };
    let progress = 0;
    /** How far the page is scrolled past the end of the flight. */
    let overshoot = 0;
    /** For each of the first cards, whether it would cover the title's words. */
    let isCrowding: boolean[] = [];
    let idleTimer: ReturnType<typeof setTimeout> | undefined;

    const findDistance = () =>
      Math.max(track.offsetHeight - stage.offsetHeight, 1);

    const draw = () => {
      frame = 0;
      // The screen has just changed size: measure() has to go first.
      if (findDistance() !== distance) return;
      overshoot = Math.max(window.scrollY - trackTop - distance, 0);
      progress = clamp((window.scrollY - trackTop) / distance);
      const step = progress * totalSteps(cards);

      if (titleRef.current) setOpacity(titleRef.current, titleOpacity(step));
      if (endRef.current) setOpacity(endRef.current, endOpacity(step, cards));
      backdropRef.current?.draw(progress);

      const items = cardsRef.current?.children ?? [];
      for (let index = 0; index < items.length; index++) {
        const item = items[index] as HTMLElement;
        const { opacity: full, transform } = cardPose(index, step, viewport);
        const opacity = isCrowding[index]
          ? Math.min(full, crowdedOpacity(step))
          : full;
        setOpacity(item, opacity);
        if (opacity > 0.01) item.style.transform = transform;
      }
      setActiveCard(cardAtStep(step, cards));
    };

    const requestDraw = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    /** Only the first two cards can be seen while the title is. */
    const findCrowding = () => {
      // Measured on the elements that hold only text, as others fill the width.
      const texts = titleRef.current?.querySelectorAll(":not(:has(*))") ?? [];
      const lines = [...texts].flatMap((text) => {
        const words = document.createRange();
        words.selectNodeContents(text);
        return [...words.getClientRects()];
      });
      const firstCards = [...(cardsRef.current?.children ?? [])].slice(0, 2);
      return firstCards.map((item, index) => {
        if (!(item instanceof HTMLElement)) return false;
        item.style.transform = cardPose(index, 0, viewport).transform;
        const card = item.firstElementChild?.getBoundingClientRect();
        return lines.some(
          (line) =>
            card &&
            line.left < card.right &&
            line.right > card.left &&
            line.top < card.bottom &&
            line.bottom > card.top,
        );
      });
    };

    const measure = () => {
      const wasShown = viewport.width > 0;
      viewport = { width: stage.clientWidth, height: stage.clientHeight };
      const oldDistance = distance;
      trackTop = track.getBoundingClientRect().top + window.scrollY;
      distance = findDistance();
      // With reduced motion the stage is not displayed and has no size.
      if (!viewport.width) return;
      const titleEnd = titleRef.current?.getBoundingClientRect().bottom ?? 0;
      const dotsStart = dotsRef.current?.getBoundingClientRect().top ?? 0;
      if (titleEnd > dotsStart) {
        return onNoRoom(cardAtStep(progress * totalSteps(cards), cards));
      }
      isCrowding = findCrowding();
      // The track grows and shrinks with the screen, so stay at the same photo.
      if (wasShown && distance !== oldDistance) {
        // A jump under way stops here, so go straight to where it was heading.
        const goal = headingTo.current;
        const place =
          goal === null ? progress : stepForCard(goal) / totalSteps(cards);
        const top = trackTop + place * distance + overshoot;
        window.scrollTo({ top, behavior: "instant" });
      }
      requestDraw();
    };

    const handleScroll = () => {
      if (viewport.width) requestDraw();
      // Safari only gained the "scrollend" event recently, so wait for quiet.
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        headingTo.current = null;
      }, SCROLL_IDLE_MS);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    // Its size changes when the fonts arrive or the text is enlarged.
    if (titleRef.current) observer.observe(titleRef.current);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idleTimer);
      // The page is kept after leaving, but the jump under way is over.
      headingTo.current = null;
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [cards, onNoRoom]);

  const scrollToStep = useCallback(
    (step: number, behavior: ScrollBehavior) => {
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const distance = track.offsetHeight - stage.offsetHeight;
      window.scrollTo({
        top: top + (step / totalSteps(cards)) * distance,
        behavior,
      });
    },
    [cards],
  );

  const goToCard = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      headingTo.current = behavior === "smooth" ? index : null;
      scrollToStep(stepForCard(index), behavior);
    },
    [scrollToStep],
  );

  const goToStart = useCallback(
    () => scrollToStep(0, "smooth"),
    [scrollToStep],
  );

  useEffect(() => {
    if (isPaused) return;
    const isPastCards = () => endRef.current?.style.visibility === "visible";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (isMotionReduced()) return;

      event.preventDefault();
      const current = headingTo.current ?? activeCard;
      if (event.key === "ArrowRight") {
        const isAtEnd = current === null && isPastCards();
        if (!isAtEnd) goToCard(Math.min((current ?? -1) + 1, cards - 1));
      } else if (current === null) {
        if (isPastCards()) goToCard(cards - 1);
      } else if (current > 0) {
        goToCard(current - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCard, cards, goToCard, isPaused]);

  return {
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
  };
}
