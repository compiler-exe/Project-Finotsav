import type { CSSProperties, Ref } from "react";
import { milestones } from "@/content/home";
import { RunUpChart } from "./RunUpChart";
import { arrivals, legs } from "./runUpTiming";
import type { RunState } from "./useRunUp";

/** Gap between a marker's centre and its label, as a share of chart height. */
const LABEL_GAP = 3.4;
type RunUpProps = { state: RunState; ref: Ref<HTMLDivElement> };

/** The run-up as a climbing chart, or as a vertical list on phones. */
export function RunUp({ state, ref }: RunUpProps) {
  return (
    <div
      ref={ref}
      data-run={state}
      className="@container relative mt-8 origin-top-left lg:mt-0"
    >
      <RunUpChart className="hidden lg:block" />
      <ol className="ml-2 flex flex-col lg:contents">
        {milestones.map(({ date, label, x, y, side }, index) => {
          const isLast = index === milestones.length - 1;
          return (
            <li
              key={date}
              style={
                {
                  "--at": `${arrivals[index]}ms`,
                  "--left": side === "below" ? `${x}%` : "auto",
                  // Right-hand labels end level with the marker's outer edge.
                  "--right": side === "above" ? `${99.1 - x}%` : "auto",
                  "--top": side === "below" ? `${y + LABEL_GAP}%` : "auto",
                  "--bottom":
                    side === "above" ? `${100 - y + LABEL_GAP}%` : "auto",
                } as CSSProperties
              }
              className={`relative pl-8 lg:absolute lg:top-(--top) lg:right-(--right) lg:bottom-(--bottom) lg:left-(--left) lg:p-0 ${
                isLast ? "" : "pb-7"
              } ${side === "above" ? "lg:text-right" : ""}`}
            >
              <PhoneTrail index={index} />
              <div className="run-label">
                <h3
                  className={`text-[24px] font-bold lg:text-[2.26cqw] ${
                    isLast ? "text-lime" : "text-pink"
                  }`}
                >
                  {date}
                </h3>
                <p className="text-[20px] text-lilac lg:-mt-[0.35cqw] lg:text-[1.96cqw]">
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

/** On phones: a date's marker and the line down to the next date. */
function PhoneTrail({ index }: { index: number }) {
  const leg = legs.at(index);
  return (
    <span aria-hidden className="lg:hidden">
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
      <span className="run-ping absolute top-2 -left-[7px] size-[18px] border-2 border-lime" />
      <span className="run-marker cut-corner-[6px] absolute top-2 -left-[7px] size-[18px] bg-paper" />
    </span>
  );
}
