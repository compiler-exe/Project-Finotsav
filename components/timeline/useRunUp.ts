import {
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { isMotionPaused, useMotionPaused } from "../motionPause";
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
/** Kept free beside the words, as they shake when a date is reached. */
const EDGE = 12;
/** The marker is never followed lower than this share of the height. */
const LOWEST_CENTRE = 0.85;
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

/** How far the chart's labels reach above their markers, in pixels. */
const labelReach = (chart: HTMLElement, markers: { y: number }[]) =>
  Math.max(
    ...[...chart.querySelectorAll("li")].map(
      (item, index) => markers[index].y - item.offsetTop,
    ),
  );

/** The most the phone list can grow before its words leave the screen. */
const listZoom = (section: HTMLElement, chart: HTMLElement) => {
  const words = document.createRange();
  const ends = [...chart.querySelectorAll(".run-label > *")].map((line) => {
    words.selectNodeContents(line);
    return words.getBoundingClientRect().right;
  });
  const left = chart.getBoundingClientRect().left;
  const room = section.getBoundingClientRect().right - left - EDGE;
  return Math.max(Math.min(LIST_ZOOM, room / (Math.max(...ends) - left)), 1);
};

const createCamera = (
  section: HTMLElement,
  chart: HTMLElement,
  backdrop: HTMLElement,
) => {
  // The drawing is only displayed in the wide layout.
  const isChart = Boolean(chart.querySelector("svg")?.getClientRects().length);
  const markers = findMarkers(chart, isChart);
  const maxZoom = isChart ? CHART_ZOOM : listZoom(section, chart);
  const sectionBox = section.getBoundingClientRect();
  const chartBox = chart.getBoundingClientRect();
  const viewHeight = isChart
    ? sectionBox.height
    : Math.min(sectionBox.height, window.innerHeight);
  // On a short screen the list has to slide up past the heading, which fades.
  const isTight = !isChart && chartBox.bottom - sectionBox.top > viewHeight;
  section.toggleAttribute("data-tight", isTight);
  // In a short window the camera looks higher, to keep labels off the heading.
  const heading = section.querySelector("h1")?.getBoundingClientRect();
  const clearOfHeading =
    isChart && heading
      ? heading.bottom -
        sectionBox.top +
        labelReach(chart, markers) * CHART_ZOOM +
        EDGE
      : 0;
  const centreY = Math.min(
    Math.max(viewHeight * 0.55, clearOfHeading),
    viewHeight * LOWEST_CENTRE,
  );
  const centre = {
    x: sectionBox.left + sectionBox.width * 0.45 - chartBox.left,
    y: sectionBox.top + centreY - chartBox.top,
  };

  const chartFrames = cameraShots.map(({ at, date, zoom }) => {
    const marker = markers[date];
    const scale = scaleAt(zoom, maxZoom);
    // Zoomed in, the marker is centred. Zoomed out, it is where it belongs.
    const x = isChart ? mix(marker.x, centre.x, zoom) : marker.x;
    // A list taller than the screen follows the climb right to the end.
    const y = mix(marker.y, centre.y, isTight && zoom ? 1 : zoom);
    const left = x - marker.x * scale;
    // The phone list must not slide up over the heading.
    const top = Math.max(y - marker.y * scale, isChart || isTight ? -Infinity : 0);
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
    finish: () => shots.forEach((shot) => shot.finish()),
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
  const isPaused = useMotionPaused();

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

  /** Goes straight to the finished chart. */
  const skip = useCallback(() => {
    hasPlayed.current = true;
    setState("finished");
  }, []);

  const replay = () => {
    if (state === "playing") return;
    sectionRef.current?.scrollIntoView({ behavior: "smooth" });
    play();
  };

  /** A tap or click anywhere during the climb jumps to its end. */
  const handleClick = (event: MouseEvent) => {
    // The second half of a double click on the replay button is not a skip.
    if (state !== "playing" || event.detail > 1) return;
    cameraRef.current?.finish();
  };

  useEffect(() => {
    const isMotionReduced = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer =
      hasPlayed.current || isMotionReduced
        ? undefined
        : setTimeout(() => {
            if (isMotionPaused()) skip();
            else play();
          }, START_DELAY_MS);
    return () => {
      clearTimeout(timer);
      cameraRef.current?.cancel();
      // Next.js keeps a page you leave, so an unfinished climb starts afresh.
      if (!hasPlayed.current) setState("still");
    };
  }, [play, skip]);

  // The climb was measured for the width it started with.
  useEffect(() => {
    if (state !== "playing") return;
    const width = window.innerWidth;
    const handleResize = () => {
      if (window.innerWidth !== width) cameraRef.current?.finish();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [state]);

  // Pausing skips to the finished chart. It can still be replayed on request.
  useEffect(() => {
    if (isPaused) cameraRef.current?.finish();
  }, [isPaused]);

  return {
    sectionRef,
    chartRef,
    backdropRef,
    state: state === "still" && isPaused ? "finished" : state,
    replay,
    handleClick,
  } as const;
}
