import { milestones } from "@/content/home";

/** The part of the Figma drawing that the chart shows. */
export const CHART = { left: 28, top: 70, width: 664, height: 350 };
const FLOOR = 412;
const PEAK = 74;

/** The height of the first date, on the same scale as CLOSES. */
const FIRST_PEAK = 7;
/**
 * Where each candle closes on the way to the next date: 0 is the floor and 100
 * the peak. The last number in a row is the height of that date. Every date is
 * a local peak, so keep it above the numbers on both sides of it.
 */
const CLOSES = [
  [4, 1, 5, 2, 8, 10, 6, 3, 1, 5, 9, 4, 7, 11, 14],
  [9, 4, 10, 16, 21],
  [14, 8, 15, 11, 22, 28],
  [20, 13, 27, 38],
  [29, 20, 33, 25, 41, 35, 49, 40, 33, 55, 79, 69, 100],
];

/** Each date pings and shakes first, then the camera zooms out a step. */
const SHAKE_MS = 300;
const ZOOM_MS = 280;
const FINAL_ZOOM_MS = 600;
const LEG_BASE_MS = 250;
const LEG_MS_PER_UNIT = 1.5;
const MIN_BODY = 4;
const WICK = { min: 3, range: 9 };

type Point = { x: number; y: number };

type Leg = {
  /** Where every candle closes, starting with the date it leaves. */
  prices: Point[];
  startsAt: number;
  duration: number;
};

const round = (value: number) => Math.round(value * 10) / 10;

const heightOf = (close: number) => round(FLOOR - (close / 100) * (FLOOR - PEAK));

export const points: Point[] = milestones.map(({ x }, index) => ({
  x: round(CHART.left + (x / 100) * CHART.width),
  y: heightOf(CLOSES[index - 1]?.at(-1) ?? FIRST_PEAK),
}));

/** The climb from each date to the next, with a stop at every date. */
export const legs = CLOSES.reduce<Leg[]>((done, closes, index) => {
  const from = points[index];
  const to = points[index + 1];
  const previous = done.at(-1);
  const startsAt = previous
    ? previous.startsAt + previous.duration + SHAKE_MS + ZOOM_MS
    : SHAKE_MS;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const prices = closes.map((close, step) => ({
    x: round(from.x + ((to.x - from.x) * (step + 1)) / closes.length),
    y: heightOf(close),
  }));
  return [
    ...done,
    {
      prices: [from, ...prices],
      startsAt,
      duration: Math.round(LEG_BASE_MS + length * LEG_MS_PER_UNIT),
    },
  ];
}, []);

/** When the climb reaches each date, in milliseconds. */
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

/** When a leg gets to each of its candles. */
const reachedAt = ({ prices, startsAt, duration }: Leg, step: number) =>
  startsAt + easedTime(step / (prices.length - 1)) * duration;

/** Where the climbing marker is over time: it rides from close to close. */
export const climberStops = [
  { at: 0, ...points[0] },
  ...legs.flatMap((leg) =>
    leg.prices.map((price, step) => ({ at: reachedAt(leg, step), ...price })),
  ),
  { at: RUN_MS, ...points[points.length - 1] },
];

/** A fixed, random-looking value from 0 to 1. */
const noise = (seed: number) => ((seed * seed * 37 + seed * 101 + 17) % 97) / 96;

const drawCandle = (open: number, close: Point, seed: number) => {
  const top = Math.min(open, close.y);
  const height = Math.max(Math.abs(open - close.y), MIN_BODY);
  return {
    x: close.x,
    top,
    height: round(height),
    high: round(top - WICK.min - noise(seed + 7) * WICK.range),
    low: round(top + height + WICK.min + noise(seed + 57) * WICK.range),
    // Smaller y is higher up the chart.
    isUp: close.y <= open,
  };
};

/** The candles on the dates. The wick reaches up to the date's text. */
export const dateCandles = points.map((point, index) => {
  const open = index === 0 ? heightOf(0) : legs[index - 1].prices.at(-2)?.y;
  return {
    ...drawCandle(open ?? point.y, point, index * 20),
    high: round(point.y - milestones[index].gap),
    appearsAt: arrivals[index],
  };
});

/** The candles between the dates. Each opens where the last one closed. */
export const candles = legs.flatMap((leg, legIndex) =>
  leg.prices.slice(1, -1).map((close, step) => ({
    ...drawCandle(leg.prices[step].y, close, legIndex * 20 + step),
    appearsAt: Math.round(reachedAt(leg, step + 1)),
  })),
);
