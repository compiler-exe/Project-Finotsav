import { useCallback, useEffect, useRef, useState } from "react";
import type { BackdropHandle } from "./Backdrop";
import {
  cardAtStep,
  cardPose,
  clamp,
  endOpacity,
  stepForCard,
  titleOpacity,
  totalSteps,
} from "./flight";

const isMotionReduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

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
 */
export function useFlight(cards: number, isPaused: boolean) {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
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

    const draw = () => {
      frame = 0;
      const progress = clamp((window.scrollY - trackTop) / distance);
      const step = progress * totalSteps(cards);

      if (titleRef.current) setOpacity(titleRef.current, titleOpacity(step));
      if (endRef.current) setOpacity(endRef.current, endOpacity(step, cards));
      backdropRef.current?.draw(progress);

      const items = cardsRef.current?.children ?? [];
      for (let index = 0; index < items.length; index++) {
        const item = items[index] as HTMLElement;
        const { opacity, transform } = cardPose(index, step, viewport);
        setOpacity(item, opacity);
        if (opacity > 0.01) item.style.transform = transform;
      }
      setActiveCard(cardAtStep(step, cards));
    };

    const requestDraw = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const measure = () => {
      viewport = { width: stage.clientWidth, height: stage.clientHeight };
      trackTop = track.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(track.offsetHeight - stage.offsetHeight, 1);
      // With reduced motion the stage is not displayed and has no size.
      if (viewport.width) requestDraw();
    };

    const handleScroll = () => {
      if (viewport.width) requestDraw();
    };
    const handleScrollEnd = () => {
      headingTo.current = null;
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("scrollend", handleScrollEnd);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scrollend", handleScrollEnd);
    };
  }, [cards]);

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
    backdropRef,
    activeCard,
    goToCard,
    goToStart,
  };
}
