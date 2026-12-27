import type { CSSProperties } from "react";
import { candles, CHART, dateCandles, points } from "./runUpTiming";

const CANDLE_WIDTH = 10;
const DATE_CANDLE_WIDTH = 14;
/** How far the glow reaches around a date's candle. */
const GLOW = 5;
const PING_SIZE = 12;

const lastPoint = points[points.length - 1];

/** The climbing candles, with a glowing one on each date, for large screens. */
export function RunUpChart({ className }: { className: string }) {
  return (
    <svg
      viewBox={`${CHART.left} ${CHART.top} ${CHART.width} ${CHART.height}`}
      fill="none"
      aria-hidden
      className={`h-auto w-full overflow-visible ${className}`}
    >
      {candles.map((candle) => (
        <Candle
          key={candle.x}
          {...candle}
          width={CANDLE_WIDTH}
          className={
            candle.isUp
              ? "origin-bottom fill-lime stroke-lime"
              : "origin-top fill-pink stroke-pink"
          }
        />
      ))}
      {/* The tip of the climb. Moved by the camera code. */}
      <rect
        x={-CANDLE_WIDTH / 2}
        y={-2}
        width={CANDLE_WIDTH}
        height={4}
        style={{ transform: `translate(${lastPoint.x}px, ${lastPoint.y}px)` }}
        className="run-head fill-lime"
      />
      {dateCandles.map((candle) => (
        <g key={candle.x}>
          <Candle
            {...candle}
            width={DATE_CANDLE_WIDTH}
            glow={GLOW}
            className="origin-bottom fill-lime stroke-lime"
          />
          <rect
            x={candle.x - PING_SIZE / 2}
            y={candle.top - PING_SIZE / 2}
            width={PING_SIZE}
            height={PING_SIZE}
            strokeWidth={1.5}
            style={atTime(candle.appearsAt)}
            className="run-ping stroke-lime"
          />
        </g>
      ))}
    </svg>
  );
}

const atTime = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

type CandleProps = {
  x: number;
  width: number;
  top: number;
  height: number;
  high: number;
  low: number;
  appearsAt: number;
  glow?: number;
  className: string;
};

function Candle({
  x,
  width,
  top,
  height,
  high,
  low,
  appearsAt,
  glow = 0,
  className,
}: CandleProps) {
  return (
    <g style={atTime(appearsAt)} className={`run-candle ${className}`}>
      {/* Two soft layers look like a glow and cost less than a blur. */}
      {glow > 0 &&
        [glow, glow / 2].map((reach) => (
          <rect
            key={reach}
            x={x - width / 2 - reach}
            y={top - reach}
            width={width + reach * 2}
            height={height + reach * 2}
            rx={reach}
            stroke="none"
            opacity={0.22}
          />
        ))}
      <path d={`M${x} ${high}V${low}`} strokeWidth={1.5} />
      <rect
        x={x - width / 2}
        y={top}
        width={width}
        height={height}
        stroke="none"
      />
    </g>
  );
}
