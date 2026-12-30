import { useEffect, useRef } from "react";
import { isMotionPaused, subscribe } from "../motionPause";
import { isCityCovered, onCityUncovered } from "./cityCover";
import { ART, createCityLife } from "./cityLife";

/** How quickly the view catches up with the hand. */
const GLIDE_MS = 130;
/** A drag this long, as a share of the screen, looks all the way across. */
const FULL_DRAG = 0.6;
/** The same for a swipe up or down, which glides into the street and back. */
const FULL_SWIPE = 0.55;
/** A swipe also tips the view up or down by this share of a mouse drag. */
const SWIPE_TILT = 0.35;
/** The least scrolling, as a share of the screen, that glides all the way. */
const MIN_SCROLL = 0.3;
/** Less hidden than this, in pixels, is not worth giving swipes up for. */
const HARDLY_HIDDEN = 40;
/** Movement before a press counts as a drag and not a tap. */
const DRAG_START_PX = 6;
/** How far a flick carries on after letting go. */
const FLICK_MS = 160;

/**
 * How far each layer slides, as a share of the screen. The pictures reach 12%
 * past every edge, so none of these may be larger than that.
 */
const REACH = { skyline: 0.065, balcony: 0.115 };

/** Scrolling this far, in pixels, glides all the way into the street. */
const FULL_SCROLL = 1300;
/** How much larger each layer gets on the way. Nearer things grow faster. */
const GROWTH = { skyline: 0.5, balcony: 1.9 };
/** The balcony fades between these points, as it passes the camera. */
const BALCONY_FADE = { from: 0.45, to: 0.85 };
/** Where the street disappears in the picture, which the glide heads for. */
const VANISHING_POINT = { x: 0.69, y: 0.5 };

/** Closer than this to where it is heading, the view counts as still. */
const STILL = 0.0005;

/** Gliding this far shows the hint has been understood. */
const HINT_DEPTH = 0.12;

const clamp = (value: number, lowest = -1) =>
  Math.min(Math.max(value, lowest), 1);

/** Places an `object-cover` picture inside a box: its corner and its scale. */
const coverBox = (width: number, height: number, position: number) => {
  const scale = Math.max(width / ART.width, height / ART.height);
  return {
    scale,
    left: (width - ART.width * scale) * position,
    top: (height - ART.height * scale) / 2,
  };
};

/** How far across `object-position` puts the picture, from 0 to 1. */
const positionOf = (canvas: HTMLCanvasElement) =>
  parseFloat(getComputedStyle(canvas).objectPosition) / 100;

/** Finds the pixel of an `object-cover` picture under a point on screen. */
const toArt = (canvas: HTMLCanvasElement, x: number, y: number) => {
  const box = canvas.getBoundingClientRect();
  const { scale, left, top } = coverBox(
    box.width,
    box.height,
    positionOf(canvas),
  );
  return [
    (x - box.left - left) / scale,
    (y - box.top - top) / scale,
  ] as const;
};

/**
 * Runs the living city: it drifts by itself, leans towards the mouse, can be
 * dragged or tapped, and scrolling anywhere on the page, or swiping up, glides
 * into the street and back. With reduced motion it stays a still picture.
 */
export function useCityView() {
  const stageRef = useRef<HTMLElement>(null);
  const skylineRef = useRef<HTMLDivElement>(null);
  const balconyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!stage || !canvas || !context) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const life = createCityLife(context);
    const view = { x: 0, y: 0 };
    const dragged = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    /** From 0 on the balcony to 1 down in the street. */
    let depth = 0;
    let depthTarget = 0;
    let frame = 0;
    let lastTime = 0;
    /** Stands still while the visitor has paused the motion. */
    let driftTime = 0;
    let width = 1;
    let height = 1;
    let canScroll = false;
    let doSwipesScroll = false;
    let isTouch = false;

    const glideTo = (value: number) => {
      depthTarget = clamp(value, 0);
      if (depthTarget > HINT_DEPTH) stage.dataset.entered = "";
      wake();
    };

    const pose = (
      element: HTMLElement | null,
      reach: number,
      growth: number,
    ) => {
      if (!element) return;
      const x = -view.x * reach * width;
      const y = -view.y * reach * height;
      element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(1 + depth * growth).toFixed(4)})`;
    };

    const tick = (time: number) => {
      const elapsed = lastTime ? Math.min(time - lastTime, 60) : 16;
      lastTime = time;
      const share = 1 - Math.exp(-elapsed / GLIDE_MS);
      const isPaused = isMotionPaused();
      if (!isPaused) driftTime += elapsed;
      const drift = {
        x: Math.sin(driftTime / 5200),
        y: Math.sin(driftTime / 3900),
      };
      let isStill = isPaused && !life.isBusy();
      for (const axis of ["x", "y"] as const) {
        const target = clamp(
          dragged[axis] + lean[axis] * 0.3 + drift[axis] * 0.12,
        );
        view[axis] += (target - view[axis]) * share;
        isStill &&= Math.abs(target - view[axis]) < STILL;
      }

      depth += (depthTarget - depth) * share;
      isStill &&= Math.abs(depthTarget - depth) < STILL;

      const balcony = balconyRef.current;
      pose(skylineRef.current, REACH.skyline, GROWTH.skyline);
      pose(balcony, REACH.balcony, GROWTH.balcony);
      if (balcony) {
        const { from, to } = BALCONY_FADE;
        const faded = Math.min(Math.max((depth - from) / (to - from), 0), 1);
        balcony.style.opacity = (1 - faded).toFixed(3);
      }
      const title = titleRef.current;
      if (title) {
        title.style.transform = `translate3d(${(view.x * 14).toFixed(2)}px, ${(view.y * 9).toFixed(2)}px, 0)`;
      }
      life.draw(elapsed, isPaused);
      // Paused and settled: nothing to draw until the visitor does something.
      frame = isStill ? 0 : requestAnimationFrame(tick);
      if (isStill) lastTime = 0;
    };

    const wake = () => {
      if (!frame && !isCityCovered()) frame = requestAnimationFrame(tick);
    };

    let press: {
      id: number;
      x: number;
      y: number;
      from: { x: number; y: number; depth: number };
    } | null = null;
    let isDragging = false;
    let speed = { x: 0, y: 0, depth: 0 };
    let lastMove = 0;

    const handlePointerDown = (event: PointerEvent) => {
      // A pen scrolls the page like a finger does.
      isTouch = event.pointerType !== "mouse";
      const isControl =
        event.target instanceof Element && event.target.closest("a, button");
      if (!event.isPrimary || event.button || isControl) return;
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: { ...dragged, depth: depthTarget },
      };
      speed = { x: 0, y: 0, depth: 0 };
      lastMove = event.timeStamp;
    };

    const handlePointerMove = (event: PointerEvent) => {
      // The button was let go outside the city, which is not reported here.
      if (press?.id === event.pointerId && !event.buttons) endPress();
      if (event.pointerType === "mouse" && !press) {
        lean.x = (event.clientX / width) * 2 - 1;
        lean.y = (event.clientY / height) * 2 - 1;
        wake();
      }
      if (press?.id !== event.pointerId) return;
      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;
      if (!isDragging) {
        if (Math.hypot(dx, dy) < DRAG_START_PX) return;
        isDragging = true;
        stage.setPointerCapture(event.pointerId);
        stage.dataset.dragging = "";
      }
      const to = {
        x: clamp(press.from.x - dx / (width * FULL_DRAG)),
        y: clamp(
          press.from.y -
            (dy / (height * FULL_DRAG)) * (isTouch ? SWIPE_TILT : 1),
        ),
      };
      const depthTo = isTouch
        ? clamp(press.from.depth - dy / (height * FULL_SWIPE), 0)
        : depthTarget;
      const elapsed = Math.max(event.timeStamp - lastMove, 1);
      speed = {
        x: (to.x - dragged.x) / elapsed,
        y: (to.y - dragged.y) / elapsed,
        depth: (depthTo - depthTarget) / elapsed,
      };
      lastMove = event.timeStamp;
      Object.assign(dragged, to);
      glideTo(depthTo);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (press?.id !== event.pointerId) return;
      if (isDragging) {
        // A flick keeps going, unless the hand had already stopped.
        if (event.timeStamp - lastMove < 60) {
          dragged.x = clamp(dragged.x + speed.x * FLICK_MS);
          dragged.y = clamp(dragged.y + speed.y * FLICK_MS);
          glideTo(depthTarget + speed.depth * FLICK_MS);
        }
      } else {
        life.tap(...toArt(canvas, event.clientX, event.clientY));
        wake();
      }
      endPress();
    };
    const endPress = () => {
      press = null;
      isDragging = false;
      delete stage.dataset.dragging;
    };
    const handleLeave = () => {
      lean.x = 0;
      lean.y = 0;
      wake();
    };

    /** On very short screens a swipe scrolls the page, which glides too. */
    const handleScroll = () => {
      const page = document.documentElement;
      // When there is little to scroll, a nudge must not go all the way in.
      const distance = Math.max(
        page.scrollHeight - page.clientHeight,
        height * MIN_SCROLL,
      );
      if (isTouch && doSwipesScroll) glideTo(window.scrollY / distance);
    };

    const handleWheel = (event: WheelEvent) => {
      // Ctrl with the wheel, or a pinch on a trackpad, zooms the page.
      if (event.ctrlKey) return;
      if (!canScroll) event.preventDefault();
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 32 : 1;
      glideTo(depthTarget + (event.deltaY * unit) / FULL_SCROLL);
      dragged.x = clamp(dragged.x + (event.deltaX * unit) / (FULL_SCROLL / 2));
    };

    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      // Touch moves the city every way, unless the page needs to scroll.
      const page = document.documentElement;
      const hidden = page.scrollHeight - page.clientHeight;
      const didSwipesScroll = doSwipesScroll;
      canScroll = hidden > 1;
      doSwipesScroll = hidden > HARDLY_HIDDEN;
      // Turned sideways, how far in the view is now follows the scrolling.
      if (doSwipesScroll && !didSwipesScroll) handleScroll();
      stage.style.touchAction = doSwipesScroll
        ? "pan-y pinch-zoom"
        : "pinch-zoom";

      const art = coverBox(
        canvas.offsetWidth,
        canvas.offsetHeight,
        positionOf(canvas),
      );
      const originX = art.left + ART.width * art.scale * VANISHING_POINT.x;
      const originY = art.top + ART.height * art.scale * VANISHING_POINT.y;
      for (const layer of [skylineRef.current, balconyRef.current]) {
        if (layer) layer.style.transformOrigin = `${originX}px ${originY}px`;
      }
      wake();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(document.documentElement);
    stage.addEventListener("pointerdown", handlePointerDown);
    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("pointerup", handlePointerUp);
    stage.addEventListener("pointercancel", endPress);
    stage.addEventListener("pointerleave", handleLeave);
    // The whole page, so it also works over the header and the footer.
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("scroll", handleScroll, { passive: true });
    const unsubscribe = subscribe(wake);
    const stopWaiting = onCityUncovered(wake);
    stage.dataset.live = "";
    wake();
    return () => {
      unsubscribe();
      stopWaiting();
      stage.dataset.opened = "";
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener("pointerdown", handlePointerDown);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerup", handlePointerUp);
      stage.removeEventListener("pointercancel", endPress);
      stage.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handleScroll);
      delete stage.dataset.live;
    };
  }, []);

  return { stageRef, skylineRef, balconyRef, titleRef, canvasRef };
}
