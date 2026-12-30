import Image from "next/image";
import type { CSSProperties } from "react";
import { type BoardTier, MAX_BLOCKS, tierId } from "@/content/sponsors";
import { inOrder } from "../home/order";

/** One across, then two, then three, so size follows rank. */
const layouts = [
  { card: "md:col-span-6", panel: "h-[230px] md:h-[380px]", column: 0 },
  { card: "md:col-span-3", panel: "h-[180px] md:h-[250px]", column: 0 },
  { card: "md:col-span-3", panel: "h-[180px] md:h-[250px]", column: 1 },
  { card: "md:col-span-2", panel: "h-[130px] md:h-[170px]", column: 0 },
  { card: "md:col-span-2", panel: "h-[130px] md:h-[170px]", column: 1 },
  { card: "md:col-span-2", panel: "h-[130px] md:h-[170px]", column: 2 },
];

type TierCardProps = {
  tier: BoardTier;
  /** 0 is the highest tier. */
  rank: number;
};

export function TierCard({ tier, rank }: TierCardProps) {
  const { name, price, blocks, sponsors } = tier;
  const isTop = rank === 0;
  const { card, panel, column } = layouts[rank] ?? layouts[layouts.length - 1];

  return (
    <li
      id={tierId(name)}
      // Its poster moves focus here.
      tabIndex={-1}
      data-reveal="settle"
      style={inOrder(column)}
      className={`tier-card scroll-mt-6 outline-none p-4 md:p-5 ${isTop ? "tier-card-top" : ""} ${card}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-2 px-1.5 pt-1">
        <div>
          <h2
            className={`font-bold text-lilac ${
              isTop ? "text-[24px] md:text-[32px]" : "text-[20px] md:text-[24px]"
            }`}
          >
            {name}
          </h2>
          <p
            className={`font-heading font-extrabold ${
              isTop
                ? "text-[40px] text-lime md:text-[64px]"
                : "text-[28px] text-pink lg:text-[32px]"
            }`}
          >
            {price}
          </p>
        </div>
        <BlockMeter filled={blocks} isTop={isTop} />
      </div>
      <div
        className={`tier-panel mt-4 flex gap-5 p-6 md:mt-5 md:gap-10 ${panel}`}
      >
        {sponsors.map((sponsor) => (
          <div key={sponsor.name} className="relative min-w-0 flex-1">
            <Image
              src={sponsor.logo}
              alt={sponsor.name}
              fill
              sizes="(min-width: 768px) 400px, 80vw"
              className="object-contain"
            />
          </div>
        ))}
      </div>
    </li>
  );
}

type BlockMeterProps = {
  filled: number;
  isTop: boolean;
};

/** The tier's stack from the home page, as a small rising meter. */
function BlockMeter({ filled, isTop }: BlockMeterProps) {
  return (
    <div aria-hidden className="mt-2 flex h-7 items-end gap-1 md:h-8 md:max-lg:gap-0.5">
      {Array.from({ length: MAX_BLOCKS }, (_, block) => (
        <span
          key={block}
          style={
            {
              "--block": block,
              height: `${30 + (70 * block) / (MAX_BLOCKS - 1)}%`,
            } as CSSProperties
          }
          className={`tier-tick w-1.5 origin-bottom ${
            block >= filled ? "bg-paper/14" : isTop ? "bg-lime" : "bg-pink"
          }`}
        />
      ))}
    </div>
  );
}
