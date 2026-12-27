import { milestones } from "@/content/home";

/** The part of the Figma drawing that the chart shows. */
export const CHART = { left: 28, top: 70, width: 664, height: 350 };

/** Each date pings and shakes first, then the camera zooms out a step. */
const SHAKE_MS = 500;
const ZOOM_MS = 500;
const FINAL_ZOOM_MS = 1000;
const LEG_BASE_MS = 450;
const LEG_MS_PER_UNIT = 3;
const BAR_WIDTH = 7;

/** Bars behind the line, copied from Figma. */
const bars = [
  { x: 40, y: 366, height: 8.00, color: "lime" },
  { x: 58.11, y: 360, height: 13.34, color: "lime" },
  { x: 76.23, y: 353.35, height: 19.97, color: "lime" },
  { x: 94.34, y: 354.59, height: 10.82, color: "lilac" },
  { x: 112.45, y: 352.29, height: 8.76, color: "lime" },
  { x: 130.57, y: 347.83, height: 11.01, color: "lime" },
  { x: 148.68, y: 341.07, height: 17.86, color: "lilac" },
  { x: 166.79, y: 341.06, height: 11.21, color: "lime" },
  { x: 184.91, y: 339.2, height: 8.27, color: "lilac" },
  { x: 203.02, y: 334.5, height: 11.00, color: "lilac" },
  { x: 221.13, y: 330.14, height: 13.05, color: "lilac" },
  { x: 239.25, y: 321.66, height: 23.34, color: "lime" },
  { x: 257.36, y: 320.61, height: 18.77, color: "lime" },
  { x: 275.47, y: 313.74, height: 13.52, color: "lime" },
  { x: 293.58, y: 304.52, height: 12.96, color: "lilac" },
  { x: 311.7, y: 290.19, height: 22.62, color: "lilac" },
  { x: 329.81, y: 280.13, height: 23.75, color: "lilac" },
  { x: 347.92, y: 276.92, height: 12.16, color: "lime" },
  { x: 366.04, y: 261.02, height: 25.96, color: "lilac" },
  { x: 384.15, y: 251.27, height: 27.46, color: "lilac" },
  { x: 402.26, y: 244.59, height: 22.82, color: "lime" },
  { x: 420.38, y: 239.82, height: 11.36, color: "lilac" },
  { x: 438.49, y: 218.45, height: 27.09, color: "lilac" },
  { x: 456.6, y: 205.55, height: 25.90, color: "lime" },
  { x: 474.72, y: 192.82, height: 24.36, color: "lilac" },
  { x: 492.83, y: 190.51, height: 13.99, color: "lime" },
  { x: 510.94, y: 178.87, height: 22.27, color: "lime" },
  { x: 529.06, y: 177.72, height: 9.56, color: "lime" },
  { x: 547.17, y: 166.4, height: 17.19, color: "lime" },
  { x: 565.28, y: 156.22, height: 22.55, color: "lilac" },
  { x: 583.4, y: 148.86, height: 22.28, color: "lime" },
  { x: 601.51, y: 143.01, height: 18.98, color: "lime" },
  { x: 619.62, y: 131.4, height: 27.20, color: "lime" },
  { x: 637.74, y: 125.52, height: 23.97, color: "lilac" },
] as const;

type Point = { x: number; y: number };

export type Leg = {
  from: Point;
  to: Point;
  startsAt: number;
  duration: number;
};

export const points: Point[] = milestones.map(({ x, y }) => ({
  x: Math.round(CHART.left + (x / 100) * CHART.width),
  y: Math.round(CHART.top + (y / 100) * CHART.height),
}));

/** The climb from each date to the next, with a stop at every date. */
export const legs = points.slice(1).reduce<Leg[]>((done, to, index) => {
  const from = points[index];
  const previous = done.at(-1);
  const startsAt = previous
    ? previous.startsAt + previous.duration + SHAKE_MS + ZOOM_MS
    : SHAKE_MS;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return [
    ...done,
    {
      from,
      to,
      startsAt,
      duration: Math.round(LEG_BASE_MS + length * LEG_MS_PER_UNIT),
    },
  ];
}, []);

/** When the line reaches each date, in milliseconds. */
export const arrivals = [
  0,
  ...legs.map(({ startsAt, duration }) => startsAt + duration),
];

export type CameraShot = {
  at: number;
  /** The date the camera is looking at. */
  date: number;
  /** 1 is fully zoomed in, 0 shows the whole chart. */
  zoom: number;
};

/** How far in the camera is while it follows each leg. */
const LEG_ZOOM = [1, 0.7, 0.46, 0.27, 0.13];

const lastArrival = arrivals[arrivals.length - 1];
export const RUN_MS = lastArrival + SHAKE_MS + FINAL_ZOOM_MS;

/** Climb, stop, zoom out, climb again, and finish on the whole chart. */
export const cameraShots: CameraShot[] = [
  { at: 0, date: 0, zoom: LEG_ZOOM[0] },
  ...legs.flatMap(({ startsAt, duration }, index) => {
    const arrivedAt = startsAt + duration;
    const zoom = LEG_ZOOM[index];
    return [
      { at: startsAt, date: index, zoom },
      { at: arrivedAt, date: index + 1, zoom },
      { at: arrivedAt + SHAKE_MS, date: index + 1, zoom },
    ];
  }),
  { at: RUN_MS, date: legs.length, zoom: 0 },
];

/** The share of a leg's time needed to cover a share of its distance. */
const easedTime = (distance: number) =>
  distance < 0.5
    ? Math.sqrt(distance / 2)
    : 1 - Math.sqrt((1 - distance) / 2);

const passedAt = (x: number) => {
  const leg = legs.find(({ to }) => x <= to.x) ?? legs[legs.length - 1];
  const share = (x - leg.from.x) / (leg.to.x - leg.from.x);
  const clamped = Math.min(Math.max(share, 0), 1);
  return Math.round(leg.startsAt + easedTime(clamped) * leg.duration);
};

/** Each bar rises as the line passes its middle. */
export const risingBars = bars.map((bar) => ({
  ...bar,
  width: BAR_WIDTH,
  risesAt: passedAt(bar.x + BAR_WIDTH / 2),
}));
