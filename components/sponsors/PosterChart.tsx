import type { CSSProperties } from "react";

/** Ups and downs shared by every poster; the climb depends on the tier. */
const WOBBLE = [0, 5, 1, 8, 3, 0, 9, 4, 11, 6, 2, 10, 5, 12, 7, 3, 11, 8, 14];
const VOLUMES = [5, 8, 6, 9, 7, 4, 10, 6, 9, 8, 5, 11, 7, 12, 9, 6, 13, 10, 16];
const AVERAGE_OVER = 4;

type PosterChartProps = {
  price: string;
  /** How far the price climbs, in blocks of the tier's stack. */
  steepness: number;
  /** Up to 18; small posters have room for fewer. */
  candles: number;
};

/** A trading chart. A drawing, not real prices: higher tiers climb higher. */
export function PosterChart({
  price,
  steepness,
  candles,
}: PosterChartProps) {
  const step = 100 / candles;
  const closes = WOBBLE.slice(0, candles + 1).map(
    (wobble, index) =>
      22 + wobble * 1.3 + steepness * 7.6 * (index / candles) ** 1.9,
  );
  const last = closes[candles];
  const average = closes
    .slice(1)
    .map((_, index) => {
      const recent = closes.slice(Math.max(0, index + 2 - AVERAGE_OVER), index + 2);
      const mean = recent.reduce((sum, close) => sum + close, 0) / recent.length;
      return `${(index + 0.5) * step},${100 - mean + 5}`;
    })
    .join(" ");

  return (
    <span aria-hidden className="relative mt-2 block min-h-0 flex-1 pr-[max(3.1em,5.4ch)] text-[11px] wide:pr-[3.3em] wide:text-[14px]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="poster-chart size-full overflow-visible"
      >
        <path
          d="M0 20H100M0 40H100M0 60H100M0 80H100M25 0V100M50 0V100M75 0V100"
          strokeWidth="1"
          opacity="0.14"
        />
        <path d="M0 100H100V0" strokeWidth="1.5" opacity="0.4" />
        {closes.slice(1).map((close, index) => (
          <Candle
            key={index}
            index={index}
            step={step}
            open={closes[index]}
            close={close}
          />
        ))}
        <polyline
          points={average}
          className="stroke-(--accent)"
          strokeWidth="1.5"
          opacity="0.8"
        />
        <path
          d={`M0 ${100 - last}H100`}
          className="poster-live stroke-(--accent)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>
      <span
        style={{ top: `${100 - last}%` }}
        className="absolute left-[calc(100%-max(3.1em,5.4ch))] -translate-y-1/2 bg-(--accent) px-1 leading-[1.45] wide:left-[calc(100%-3.3em)] wide:py-0.5 wide:leading-[1.15]"
      >
        <span className="font-bold text-ink">{price}</span>
      </span>
    </span>
  );
}

type CandleProps = {
  index: number;
  step: number;
  open: number;
  close: number;
};

/** Lime for a rise and pink for a fall, with its volume bar below. */
function Candle({ index, step, open, close }: CandleProps) {
  const isRise = close > open;
  const x = index * step;
  const middle = x + step / 2;
  const top = 100 - Math.max(open, close);
  const bottom = 100 - Math.min(open, close);

  return (
    <g
      style={{ "--candle": index } as CSSProperties}
      className={`poster-candle ${
        isRise ? "fill-lime stroke-lime" : "fill-pink stroke-pink"
      }`}
      strokeWidth="1.5"
    >
      <path d={`M${middle} ${top - 3.5}V${top}M${middle} ${bottom}V${bottom + 3}`} />
      <rect
        x={x + step * 0.18}
        y={top}
        width={step * 0.64}
        height={bottom - top}
        stroke="none"
      />
      <rect
        x={x + step * 0.18}
        y={100 - VOLUMES[index]}
        width={step * 0.64}
        height={VOLUMES[index]}
        stroke="none"
        opacity="0.38"
      />
    </g>
  );
}
