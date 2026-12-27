import type { CSSProperties } from "react";
import { sponsorTiers } from "@/content/home";
import cityArt from "@/public/images/city-art.png";
import { TintedArt } from "../TintedArt";
import { inOrder } from "./order";
import { SectionHeading } from "./SectionHeading";

export function Sponsors() {
  return (
    <section
      id="sponsors"
      className="relative isolate overflow-hidden bg-ink py-16 md:py-[70px]"
    >
      <TintedArt
        image={cityArt}
        imageClassName="opacity-28"
        tintClassName="opacity-22"
      />
      <div className="page-width relative">
        <div className="lg:absolute">
          <SectionHeading>{"Buy into the\nmarket"}</SectionHeading>
        </div>
        <ul className="mt-9 flex flex-col gap-7 lg:mt-0 lg:grid lg:grid-cols-6 lg:items-end lg:gap-[15px] lg:pt-[120px]">
          {sponsorTiers.map((tier, index) => (
            <Tier
              key={tier.name}
              {...tier}
              order={index}
              isTop={index === sponsorTiers.length - 1}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

const blockAt = (block: number) => ({ "--block": block }) as CSSProperties;

type TierProps = (typeof sponsorTiers)[number] & {
  order: number;
  isTop: boolean;
};

function Tier({ name, price, blocks, order, isTop }: TierProps) {
  return (
    <li data-reveal="stack" style={inOrder(order)}>
      <div className="flex items-baseline justify-between lg:block">
        <h3 className="text-[22px] font-bold text-lilac lg:text-[26px]">
          {name}
        </h3>
        <p
          className={`font-heading text-[26px] font-extrabold lg:text-[clamp(1.75rem,2.45vw,2.1875rem)] ${
            isTop ? "text-lime" : "text-pink"
          }`}
        >
          {price}
        </p>
      </div>
      {/* Stacks upwards on wide screens and runs left to right on phones. */}
      <div className="mt-2 grid grid-cols-7 gap-1.5 lg:flex lg:flex-col-reverse lg:gap-[9px]">
        {Array.from({ length: blocks - 1 }, (_, block) => (
          <span
            key={block}
            style={blockAt(block)}
            className="stack-block h-7 bg-pink/22 lg:h-[62px]" />
        ))}
        <span
          style={blockAt(blocks - 1)}
          className={`stack-block h-7 cut-corner-[9px] lg:h-[62px] lg:cut-corner-[19px] ${
            isTop ? "bg-lime" : "bg-pink"
          }`}
        />
      </div>
    </li>
  );
}
