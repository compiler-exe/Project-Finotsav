import { useCallback, useEffect, useRef, useState } from "react";
import {
  cameraShots,
  CHART,
  climberStops,
  points,
  RUN_MS,
} from "./runUpTiming";

/** "still" is before, or without, any animation. */
export type RunState = "still" | "playing" | "finished";

/** Matches the pace of the climb, so the camera stays with it. */
const EASING = "cubic-bezier(0.45, 0, 0.55, 1)";
/** Lets the page settle before the climb begins. */
const START_DELAY_MS = 250;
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

  const climberFrames = climberStops.map(({ at, x, y }) => ({
    offset: at / RUN_MS,
    transform: `translate(${x}px, ${y}px)`,
  }));

  const chartShot = chart.animate(chartFrames, RUN_MS);
  const climb = chart
    .querySelector(".run-head")
    ?.animate(climberFrames, RUN_MS);
  const shots = [
    chartShot,
    backdrop.animate(backdropFrames, RUN_MS),
    ...(climb ? [climb] : []),
  ];
  return {
    onFinish: (callback: () => void) => {
      chartShot.onfinish = callback;
    },
    cancel: () => shots.forEach((shot) => shot.cancel()),
  };
};

/** Plays the climb when the page opens, then again on request. */
export function useRunUp() {
  const sectionRef = useRef<HTMLElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<ReturnType<typeof createCamera>>(null);
  const hasPlayed = useRef(false);
  const [state, setState] = useState<RunState>("still");

  const play = useCallback(() => {
    if (!sectionRef.current || !chartRef.current || !backdropRef.current) {
      return;
    }
    // Measured afresh each time, in case the window has changed size.
    cameraRef.current?.cancel();
    const camera = createCamera(
      sectionRef.current,
      chartRef.current,
      backdropRef.current,
    );
    cameraRef.current = camera;
    hasPlayed.current = false;
    setState("playing");
    camera.onFinish(() => {
      hasPlayed.current = true;
      setState("finished");
    });
  }, []);

  const replay = () => {
    if (state !== "finished") return;
    sectionRef.current?.scrollIntoView({ behavior: "smooth" });
    play();
  };

  useEffect(() => {
    const isMotionReduced = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (hasPlayed.current || isMotionReduced) return;

    const timer = setTimeout(play, START_DELAY_MS);
    return () => {
      clearTimeout(timer);
      cameraRef.current?.cancel();
    };
  }, [play]);

  return { sectionRef, chartRef, backdropRef, state, replay };
}
