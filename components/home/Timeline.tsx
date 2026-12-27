import Image from "next/image";
import type { CSSProperties } from "react";
import { milestones } from "@/content/home";
import runUp from "@/public/images/home/run-up.svg";
import tradingFloor from "@/public/images/home/trading-floor.png";
import { TintedArt } from "../TintedArt";
import { SectionHeading } from "./SectionHeading";

/** Gap between a marker's centre and its label, as a share of chart height. */
const LABEL_GAP = 3.4;

export function Timeline() {
  return (
    <section
      id="timeline"
      className="relative isolate overflow-hidden bg-card py-16 md:py-[70px]"
    >
      <TintedArt
        image={tradingFloor}
        imageClassName="opacity-35"
        tintClassName="opacity-28"
      />
      <div className="page-width">
        <SectionHeading>The run-up</SectionHeading>
        <div className="@container relative mt-8 lg:mt-0">
          <Image src={runUp} alt="" className="hidden h-auto w-full lg:block" />
          <ol className="ml-2 flex flex-col gap-7 border-l-4 border-pink lg:contents">
            {milestones.map(({ date, label, x, y, side }, index) => (
              <li
                key={date}
                style={
                  {
                    "--left": side === "below" ? `${x}%` : "auto",
                    // Right-hand labels end level with the marker's outer edge.
                    "--right": side === "above" ? `${99.1 - x}%` : "auto",
                    "--top": side === "below" ? `${y + LABEL_GAP}%` : "auto",
                    "--bottom":
                      side === "above" ? `${100 - y + LABEL_GAP}%` : "auto",
                  } as CSSProperties
                }
                className={`relative pl-7 lg:absolute lg:top-(--top) lg:right-(--right) lg:bottom-(--bottom) lg:left-(--left) lg:pl-0 ${
                  side === "above" ? "lg:text-right" : ""
                }`}
              >
                <span className="cut-corner-[6px] absolute top-2 -left-[11px] size-[18px] bg-paper lg:hidden" />
                <h3
                  className={`text-[24px] font-bold lg:text-[2.26cqw] ${
                    index === milestones.length - 1 ? "text-lime" : "text-pink"
                  }`}
                >
                  {date}
                </h3>
                <p className="text-[20px] text-lilac lg:-mt-[0.35cqw] lg:text-[1.96cqw]">
                  {label}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
