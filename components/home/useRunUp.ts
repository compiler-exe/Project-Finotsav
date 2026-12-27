import { useEffect, useRef, useState } from "react";
import { CHART, RUN_MS, cameraShots, points } from "./runUpTiming";

export type RunState = "finished" | "waiting" | "playing";

/** Matches the easing of the climbing line, so the camera stays with it. */
const EASING = "cubic-bezier(0.45, 0, 0.55, 1)";
const CHART_ZOOM = 2.6;
const LIST_ZOOM = 1.4;
/** The background zooms less than the chart, which gives a sense of depth. */
const BACKDROP_ZOOM = 1.3;

const scaleAt = (zoom: number, maxZoom: number) => 1 + zoom * (maxZoom - 1);

const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

/** Where each date's marker sits inside the chart, in pixels. */
const findMarkers = (chart: HTMLElement, isChart: boolean) => {
  if (isChart) {
    const unit = chart.offsetWidth / CHART.width;
    return points.map(({ x, y }) => ({
      x: (x - CHART.left) * unit,
      y: (y - CHART.top) * unit,
    }));
  }
  return [...chart.querySelectorAll("li")].map((item) => ({
    x: 0,
    y: item.offsetTop + 17,
  }));
};

const createCamera = (
  section: HTMLElement,
  chart: HTMLElement,
  backdrop: HTMLElement,
) => {
  const isChart = matchMedia("(min-width: 64rem)").matches;
  const markers = findMarkers(chart, isChart);
  const sectionBox = section.getBoundingClientRect();
  const chartBox = chart.getBoundingClientRect();
  const centre = {
    x: sectionBox.left + sectionBox.width * 0.45 - chartBox.left,
    y: sectionBox.top + sectionBox.height * 0.55 - chartBox.top,
  };

  const chartFrames = cameraShots.map(({ at, date, zoom }) => {
    const marker = markers[date];
    const scale = scaleAt(zoom, isChart ? CHART_ZOOM : LIST_ZOOM);
    // Zoomed in, the marker is centred. Zoomed out, it is where it belongs.
    const x = isChart ? mix(marker.x, centre.x, zoom) : marker.x;
    const y = mix(marker.y, centre.y, zoom);
    const left = x - marker.x * scale;
    // The phone list must not slide up over the heading.
    const top = Math.max(y - marker.y * scale, isChart ? -Infinity : 0);
    return {
      offset: at / RUN_MS,
      easing: EASING,
      transform: `translate(${left}px, ${top}px) scale(${scale})`,
    };
  });
  const backdropFrames = cameraShots.map(({ at, zoom }) => ({
    offset: at / RUN_MS,
    easing: EASING,
    transform: `scale(${scaleAt(zoom, BACKDROP_ZOOM)})`,
  }));

  const chartShot = chart.animate(chartFrames, RUN_MS);
  const shots = [chartShot, backdrop.animate(backdropFrames, RUN_MS)];
  return {
    onFinish: (callback: () => void) => {
      chartShot.onfinish = callback;
    },
    pause: () => shots.forEach((shot) => shot.pause()),
    cancel: () => shots.forEach((shot) => shot.cancel()),
  };
};

/** Plays the climb once, when most of the section is on screen. */
export function useRunUp() {
  const sectionRef = useRef<HTMLElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const hasPlayed = useRef(false);
  const [state, setState] = useState<RunState>("finished");

  useEffect(() => {
    const section = sectionRef.current;
    const chart = chartRef.current;
    const backdrop = backdropRef.current;
    const trigger = triggerRef.current;
    const isMotionReduced = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!section || !chart || !backdrop || !trigger) return;
    if (hasPlayed.current || isMotionReduced) return;

    let camera: ReturnType<typeof createCamera> | undefined;

    const observer = new IntersectionObserver(([entry]) => {
      // Measure afresh each time, in case the window has changed size.
      camera?.cancel();
      camera = createCamera(section, chart, backdrop);
      if (!entry.isIntersecting) {
        camera.pause();
        setState("waiting");
        return;
      }
      observer.disconnect();
      setState("playing");
      camera.onFinish(() => {
        hasPlayed.current = true;
        setState("finished");
      });
    });
    observer.observe(trigger);
    return () => {
      observer.disconnect();
      camera?.cancel();
    };
  }, []);

  return { sectionRef, chartRef, backdropRef, triggerRef, state };
}
