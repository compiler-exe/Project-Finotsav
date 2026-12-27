import type { CSSProperties } from "react";
import { CHART, legs, points, risingBars, arrivals } from "./runUpTiming";

/** A 12-unit square with a clipped corner, centred on 0,0. */
const MARKER = "M-6 -6H6V2L2 6H-6Z";

const barFill = { lime: "fill-lime/60", lilac: "fill-lilac/55" };

/** The climbing line, its bars and its markers, for large screens. */
export function RunUpChart({ className }: { className: string }) {
  return (
    <svg
      viewBox={`${CHART.left} ${CHART.top} ${CHART.width} ${CHART.height}`}
      fill="none"
      aria-hidden
      className={`h-auto w-full overflow-visible ${className}`}
    >
      {risingBars.map(({ x, y, width, height, color, risesAt }) => (
        <rect
          key={x}
          x={x}
          y={y}
          width={width}
          height={height}
          style={{ "--at": `${risesAt}ms` } as CSSProperties}
          className={`run-bar ${barFill[color]}`}
        />
      ))}
      {legs.map(({ from, to, startsAt, duration }) => (
        <path
          key={from.x}
          d={`M${from.x} ${from.y}L${to.x} ${to.y}`}
          pathLength={1}
          strokeDasharray={1}
          strokeWidth={4}
          style={
            {
              "--at": `${startsAt}ms`,
              "--duration": `${duration}ms`,
            } as CSSProperties
          }
          className="run-line stroke-pink"
        />
      ))}
      {points.map(({ x, y }, index) => (
        <g
          key={x}
          transform={`translate(${x} ${y})`}
          style={{ "--at": `${arrivals[index]}ms` } as CSSProperties}
        >
          <path d={MARKER} strokeWidth={1.5} className="run-ping stroke-lime" />
          <path d={MARKER} className="run-marker fill-paper" />
        </g>
      ))}
      {legs.map(({ from, to, startsAt, duration }) => (
        <g key={from.x} transform={`translate(${from.x} ${from.y})`}>
          <path
            d={MARKER}
            style={
              {
                "--at": `${startsAt}ms`,
                "--duration": `${duration}ms`,
                "--dx": `${to.x - from.x}px`,
                "--dy": `${to.y - from.y}px`,
              } as CSSProperties
            }
            className="run-head fill-lime"
          />
        </g>
      ))}
    </svg>
  );
}
