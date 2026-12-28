import Image from "next/image";
import {
  type Ref,
  type RefObject,
  useImperativeHandle,
  useRef,
} from "react";
import cityPink from "@/public/images/gallery/city-pink.webp";
import cityViolet from "@/public/images/gallery/city-violet.webp";
import { clamp } from "./flight";

/** Chart heights from left to right: 0 is the bottom, 1 the top. */
const CHART = [
  0.08, 0.16, 0.12, 0.24, 0.2, 0.33, 0.27, 0.22, 0.35, 0.46, 0.4, 0.52, 0.47,
  0.38, 0.5, 0.63, 0.57, 0.7, 0.64, 0.77, 0.72, 0.86, 0.94,
];

const chartPath = CHART.map(
  (value, index) =>
    `${index ? "L" : "M"}${((index / (CHART.length - 1)) * 1000).toFixed(1)} ${((1 - value) * 400).toFixed(1)}`,
).join("");

const chartHeightAt = (progress: number) => {
  const position = clamp(progress) * (CHART.length - 1);
  const start = Math.min(Math.floor(position), CHART.length - 2);
  return CHART[start] + (CHART[start + 1] - CHART[start]) * (position - start);
};

/** The art fills the height of the screen, so on phones it is wider than it. */
const SIZES = "(max-aspect-ratio: 16/9) 180vh, 100vw";

export type BackdropHandle = {
  /** Draws the backdrop for a scroll progress between 0 and 1. */
  draw: (progress: number) => void;
};

/** Moves using only transform and opacity, to stay smooth on phones. */
export function Backdrop({ ref }: { ref: Ref<BackdropHandle> }) {
  const artRef = useRef<HTMLDivElement>(null);
  const pinkRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    draw: (progress) => {
      const hidden = (1 - progress) * 100;
      const height = chartHeightAt(progress) * 100;
      const move = (target: RefObject<HTMLDivElement | null>, to: string) => {
        if (target.current) target.current.style.transform = to;
      };

      move(artRef, `scale(${(1 + progress * 0.18).toFixed(4)})`);
      if (pinkRef.current) pinkRef.current.style.opacity = progress.toFixed(3);
      // The window slides in while the line slides back, so the line stays
      // still on screen and is uncovered from the left.
      move(windowRef, `translate3d(${-hidden}%, 0, 0)`);
      move(lineRef, `translate3d(${hidden}%, 0, 0)`);
      move(headRef, `translate3d(${progress * 100}%, ${-height}%, 0)`);
    },
  }));

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div ref={artRef} className="absolute inset-0 will-change-transform">
        <Image
          src={cityViolet}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes={SIZES}
          className="object-cover max-md:object-[72%]"
        />
        <div
          ref={pinkRef}
          className="absolute inset-0 opacity-0 will-change-[opacity]"
        >
          <Image
            src={cityPink}
            alt=""
            fill
            sizes={SIZES}
            className="object-cover max-md:object-[72%]"
          />
        </div>
      </div>
      <div className="absolute inset-0 bg-ink/45" />
      <div className="absolute inset-x-0 top-[22%] bottom-[14%]">
        <div
          ref={windowRef}
          className="absolute inset-0 [transform:translateX(-100%)] overflow-hidden will-change-transform"
        >
          <div
            ref={lineRef}
            className="absolute inset-0 [transform:translateX(100%)] will-change-transform"
          >
            <svg
              viewBox="0 0 1000 400"
              preserveAspectRatio="none"
              fill="none"
              className="size-full overflow-visible"
            >
              <path
                d={chartPath}
                stroke="var(--color-lime)"
                strokeWidth="4"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
        <div ref={headRef} className="absolute inset-0 will-change-transform">
          <span className="absolute bottom-0 left-0 size-3.5 -translate-x-1/2 translate-y-1/2 bg-paper" />
        </div>
      </div>
      <div className="absolute -inset-[20%] rotate-8 overflow-hidden opacity-35">
        <div className="rain absolute inset-x-0 top-0 -bottom-[480px]" />
      </div>
    </div>
  );
}
