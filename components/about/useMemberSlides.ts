import { useEffect, useRef, useState } from "react";
import { useMotionPaused } from "../motionPause";
import { type Atoms, createAtoms } from "./atoms";

const REST_MS = 3800;
/** Someone who picks a member gets more time to look at them. */
const CHOSEN_REST_MS = 12000;
const CHANGE_MS = 2600;

const isMotionReduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Slow to leave and to settle, quick in between. */
const ease = (share: number) => share * share * (3 - 2 * share);

type Slides = {
  shown: number;
  /** The member who comes next, once a change has been asked for. */
  target: number | null;
  /** Whose name is shown: it changes halfway, when the new face appears. */
  named: number;
  /** The last change was asked for, and did not happen by itself. */
  isChosen: boolean;
  /** The atoms are in flight and stand in for the photos. */
  isFlying: boolean;
};

/**
 * Moves through the members by itself while it can be seen, and on request.
 * `cutPx` is the clipped corner of the photo.
 */
export function useMemberSlides(count: number, cutPx: number) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atomsRef = useRef<Atoms>(null);
  const [slides, setSlides] = useState<Slides>({
    shown: 0,
    target: null,
    named: 0,
    isChosen: false,
    isFlying: false,
  });
  const [isInView, setIsInView] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const isPaused = useMotionPaused();
  const { shown, target, isChosen } = slides;

  /** Asked for during a change, it ends that one and starts from there. */
  const move = (steps: number) =>
    setSlides((now) => {
      const from = now.target ?? now.shown;
      return {
        shown: from,
        target: (from + steps + count) % count,
        named: from,
        isChosen: true,
        isFlying: false,
      };
    });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let isOnScreen = false;
    const update = () => setIsInView(isOnScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        isOnScreen = entry.isIntersecting;
        update();
      },
      { threshold: 0.3 },
    );
    observer.observe(frame);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      // Next.js keeps a page you leave, and the mouse may have left it since.
      setIsHeld(false);
    };
  }, []);

  const canPlay = isInView && !isHeld && !isPaused && count > 1;
  useEffect(() => {
    if (!canPlay || target !== null || isMotionReduced()) return;
    const timer = setTimeout(
      () =>
        setSlides((now) => ({
          ...now,
          target: (now.shown + 1) % count,
          isChosen: false,
        })),
      isChosen ? CHOSEN_REST_MS : REST_MS,
    );
    return () => clearTimeout(timer);
  }, [canPlay, target, count, isChosen]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (target === null || !frame || !canvas) return;
    let isCancelled = false;
    let request = 0;

    const finish = () =>
      setSlides((now) => ({
        ...now,
        shown: target,
        target: null,
        named: target,
        isFlying: false,
      }));
    const photoOf = (index: number) =>
      frame.querySelector<HTMLImageElement>(`[data-member="${index}"] img`);

    const change = async () => {
      const before = photoOf(shown);
      const after = photoOf(target);
      if (!before || !after) return finish();
      // A photo that fails to load must not stop the slideshow.
      await Promise.all([before, after].map((photo) => photo.decode())).catch(
        () => {},
      );
      if (isCancelled) return;
      const isLoaded = before.naturalWidth > 0 && after.naturalWidth > 0;
      if (isMotionReduced() || !isLoaded) return finish();
      atomsRef.current ??= createAtoms(canvas);
      const atoms = atomsRef.current;
      if (!atoms || atoms.isLost()) return finish();

      atoms.prepare(before, after, cutPx);
      atoms.draw(0, 0);
      setSlides((now) => ({ ...now, isFlying: true }));
      let startedAt = 0;
      let isNamed = false;
      const tick = (time: number) => {
        startedAt ||= time;
        const share = Math.min((time - startedAt) / CHANGE_MS, 1);
        atoms.draw(ease(share), (time - startedAt) / 1000);
        if (share > 0.5 && !isNamed) {
          isNamed = true;
          setSlides((now) => ({ ...now, named: target }));
        }
        if (share < 1) request = requestAnimationFrame(tick);
        else finish();
      };
      request = requestAnimationFrame(tick);
    };
    change();

    return () => {
      isCancelled = true;
      cancelAnimationFrame(request);
    };
  }, [shown, target, cutPx]);

  // The photo is back in place by now, so the atoms can go.
  useEffect(() => {
    if (!slides.isFlying) atomsRef.current?.clear();
  }, [slides.isFlying]);

  return { frameRef, canvasRef, slides, move, setIsHeld };
}
