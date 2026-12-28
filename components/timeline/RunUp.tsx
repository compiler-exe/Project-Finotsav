import type { CSSProperties, Ref } from "react";
import { milestones } from "@/content/home";
import { RunUpChart } from "./RunUpChart";
import { arrivals, CHART, legs, points } from "./runUpTiming";
import type { RunState } from "./useRunUp";

const acrossChart = (units: number) => `${(units / CHART.width) * 100}%`;

const placeLabel = (index: number) => {
  const { align, gap } = milestones[index];
  const x = points[index].x - CHART.left;
  const bottom = CHART.top + CHART.height - points[index].y + gap;
  return {
    "--left": align === "start" ? acrossChart(x) : "auto",
    "--right": align === "end" ? acrossChart(CHART.width - x) : "auto",
    "--bottom": `${(bottom / CHART.height) * 100}%`,
  };
};

type RunUpProps = { state: RunState; ref: Ref<HTMLDivElement> };

/** The run-up as a climbing chart, or as a vertical list on phones. */
export function RunUp({ state, ref }: RunUpProps) {
  return (
    <div
      ref={ref}
      data-run={state}
      className="@container relative mt-8 origin-top-left wide:mt-0"
    >
      <RunUpChart className="hidden wide:block" />
      <ol className="ml-2 flex flex-col wide:contents">
        {milestones.map(({ date, label, align }, index) => {
          const isLast = index === milestones.length - 1;
          return (
            <li
              key={date}
              style={
                {
                  "--at": `${arrivals[index]}ms`,
                  ...placeLabel(index),
                } as CSSProperties
              }
              className={`relative pl-8 wide:absolute wide:right-(--right) wide:bottom-(--bottom) wide:left-(--left) wide:p-0 ${
                isLast ? "" : "pb-7"
              } ${align === "end" ? "wide:text-right" : ""}`}
            >
              <PhoneTrail index={index} />
              <div className="run-label text-glow-ink">
                <h2
                  className={`text-[28px] leading-[1.15] font-bold wide:text-[2.75cqw] ${
                    isLast ? "text-lime" : "text-pink"
                  }`}
                >
                  {date}
                </h2>
                <p className="text-[20px] leading-[1.2] font-bold text-paper wide:text-[2cqw] wide:whitespace-pre-line">
                  {label}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** On phones: a date's candle and the line down to the next date. */
function PhoneTrail({ index }: { index: number }) {
  const leg = legs.at(index);
  return (
    <span aria-hidden className="wide:hidden">
      {leg && (
        <span
          style={
            {
              "--at": `${leg.startsAt}ms`,
              "--duration": `${leg.duration}ms`,
            } as CSSProperties
          }
          className="run-trail absolute top-[17px] left-0 h-full w-1 origin-top bg-pink"
        />
      )}
      <span className="run-ping absolute top-[8px] -left-[7px] size-[18px] border-2 border-lime" />
      <span className="run-marker absolute top-0 -left-[7px] flex h-[34px] w-[18px] items-center justify-center">
        <span className="absolute inset-y-0 w-0.5 bg-lime" />
        <span className="relative h-5 w-3 bg-lime ring-4 ring-lime/25" />
      </span>
    </span>
  );
}
