import { useEffect, useRef } from "react";
import { ART, createCityLife } from "./cityLife";

/** How quickly the view catches up with the hand. */
const GLIDE_MS = 130;
/** A drag this long, as a share of the screen, looks all the way across. */
const FULL_DRAG = 0.6;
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

const clamp = (value: number) => Math.min(Math.max(value, -1), 1);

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
 * dragged or tapped, and scrolling glides into the street and back. With reduced motion it stays a still picture.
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
    let width = 1;
    let height = 1;
    let canScroll = false;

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
      const drift = { x: Math.sin(time / 5200), y: Math.sin(time / 3900) };
      for (const axis of ["x", "y"] as const) {
        const target = clamp(
          dragged[axis] + lean[axis] * 0.3 + drift[axis] * 0.12,
        );
        view[axis] += (target - view[axis]) * share;
      }

      depth += (depthTarget - depth) * share;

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
      life.draw(elapsed);
      frame = requestAnimationFrame(tick);
    };

    let press: {
      id: number;
      x: number;
      y: number;
      from: { x: number; y: number };
    } | null = null;
    let isDragging = false;
    let speed = { x: 0, y: 0 };
    let lastMove = 0;

    const handlePointerDown = (event: PointerEvent) => {
      const isControl =
        event.target instanceof Element && event.target.closest("a, button");
      if (!event.isPrimary || event.button || isControl) return;
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: { ...dragged },
      };
      speed = { x: 0, y: 0 };
      lastMove = event.timeStamp;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !press) {
        lean.x = (event.clientX / width) * 2 - 1;
        lean.y = (event.clientY / height) * 2 - 1;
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
        y: clamp(press.from.y - dy / (height * FULL_DRAG)),
      };
      const elapsed = Math.max(event.timeStamp - lastMove, 1);
      speed = {
        x: (to.x - dragged.x) / elapsed,
        y: (to.y - dragged.y) / elapsed,
      };
      lastMove = event.timeStamp;
      Object.assign(dragged, to);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (press?.id !== event.pointerId) return;
      if (isDragging) {
        // A flick keeps going, unless the hand had already stopped.
        if (event.timeStamp - lastMove < 60) {
          dragged.x = clamp(dragged.x + speed.x * FLICK_MS);
          dragged.y = clamp(dragged.y + speed.y * FLICK_MS);
        }
      } else {
        life.tap(...toArt(canvas, event.clientX, event.clientY));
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
    };

    const handleWheel = (event: WheelEvent) => {
      // Ctrl with the wheel, or a pinch on a trackpad, zooms the page.
      if (event.ctrlKey) return;
      if (!canScroll) event.preventDefault();
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 32 : 1;
      depthTarget = Math.min(
        Math.max(depthTarget + (event.deltaY * unit) / FULL_SCROLL, 0),
        1,
      );
      dragged.x = clamp(dragged.x + (event.deltaX * unit) / (FULL_SCROLL / 2));
    };

    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      // Touch moves the city every way, unless the page needs to scroll.
      const page = document.documentElement;
      canScroll = page.scrollHeight > page.clientHeight + 1;
      stage.style.touchAction = canScroll ? "pan-y pinch-zoom" : "pinch-zoom";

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
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(document.documentElement);
    stage.addEventListener("pointerdown", handlePointerDown);
    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("pointerup", handlePointerUp);
    stage.addEventListener("pointercancel", endPress);
    stage.addEventListener("pointerleave", handleLeave);
    stage.addEventListener("wheel", handleWheel, { passive: false });
    stage.dataset.live = "";
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener("pointerdown", handlePointerDown);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerup", handlePointerUp);
      stage.removeEventListener("pointercancel", endPress);
      stage.removeEventListener("pointerleave", handleLeave);
      stage.removeEventListener("wheel", handleWheel);
      delete stage.dataset.live;
    };
  }, []);

  return { stageRef, skylineRef, balconyRef, titleRef, canvasRef };
}
