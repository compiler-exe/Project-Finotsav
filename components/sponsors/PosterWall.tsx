import { type BoardTier, sponsorBoard, tierId } from "@/content/sponsors";
import { GlitchText } from "../GlitchText";
import { inOrder } from "../home/order";
import { JumpLink } from "../JumpLink";
import { ScreenEffects } from "../ScreenEffects";
import { PosterChart } from "./PosterChart";
import { PosterRoom } from "./PosterRoom";

/**
 * Highest tier first. On wide screens the top tier hangs on the back wall and
 * the rest on the side walls. Phones show one flat wall, in order of tier.
 */
const posters = [
  {
    wall: "back",
    accent: "[--accent:var(--color-lime)]",
    look: "col-span-6 h-[270px] wide:h-[clamp(300px,47svh,480px)]",
  },
  {
    wall: "left",
    accent: "[--accent:var(--color-pink)]",
    look: "col-span-3 h-[210px] wide:h-[clamp(270px,40svh,400px)]",
  },
  {
    wall: "right",
    accent: "[--accent:var(--color-blue)]",
    look: "col-span-3 h-[210px] wide:w-full wide:h-[clamp(240px,35svh,350px)]",
  },
  {
    wall: "left",
    accent: "[--accent:var(--color-lilac)]",
    look: "col-span-2 h-[165px] wide:h-[clamp(200px,28svh,280px)] wide:w-[74%]",
  },
  {
    wall: "right",
    accent: "[--accent:var(--color-paper)]",
    look: "col-span-2 h-[165px] wide:h-[clamp(190px,27svh,260px)] wide:w-[50%]",
  },
  {
    wall: "right",
    accent:
      "[--accent:color-mix(in_srgb,var(--color-pink)_45%,var(--color-soft))]",
    look: "col-span-2 h-[165px] wide:h-[clamp(165px,23svh,220px)] wide:w-[43%]",
  },
];

export function PosterWall() {
  const postersOn = (wall: string) =>
    sponsorBoard.map((tier, rank) =>
      posters[rank]?.wall === wall ? (
        <Poster
          key={tier.name}
          tier={tier}
          rank={rank}
          {...posters[rank]}
        />
      ) : null,
    );

  return (
    <PosterRoom>
      <div className="room-sway page-width grid grid-cols-6 content-center gap-3 pt-[12.6ch] pb-14 cramped:pt-[14.9ch] zoomed:pt-[20ch] md:gap-5 wide:min-h-[max(100svh,800px)] wide:grid-cols-[30fr_40fr_30fr] wide:gap-0 wide:px-0 wide:pt-[9.4ch] wide:pb-12">
        <div className="wall wall-back wide:order-2 wide:flex-col wide:justify-center wide:px-10">
          <div className="order-first col-span-6 mb-5 text-center">
            <h1 className="opening-rise font-heading text-[clamp(2.125rem,8vw,3.5rem)] zoomed:text-[14vw] enlarged:text-[8.4vw] wide:text-[clamp(2.25rem,3.9vw,3.75rem)] leading-[1.08] font-extrabold tracking-[-0.02em] text-glow-ink [--delay:100ms]">
              <GlitchText>{"Buy into the\nmarket"}</GlitchText>
            </h1>
            <p className="opening-rise mt-3 text-[18px] font-bold text-glow-ink [--delay:250ms] md:text-[22px] wide:text-[clamp(1rem,1.5vw,1.375rem)]">
              30–31 JAN 2027 / NIT ROURKELA
            </p>
          </div>
          {postersOn("back")}
        </div>
        <div className="wall wall-left wide:order-1 wide:flex-col wide:items-center wide:justify-center wide:pr-7 wide:pl-[clamp(60px,7.6vw,110px)]">
          {postersOn("left")}
        </div>
        <div className="wall wall-right wide:order-3 wide:flex-wrap wide:content-center wide:items-start wide:justify-between wide:pt-12 wide:pr-[clamp(60px,7.6vw,110px)] wide:pl-7">
          {postersOn("right")}
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b/srgb from-ink/85 to-transparent wide:h-full wide:via-transparent wide:via-18%"
      />
      <ScreenEffects />
    </PosterRoom>
  );
}

type PosterProps = {
  tier: BoardTier;
  rank: number;
  /** The colour of the frame, name bar and price. */
  accent: string;
  /** Size and position on the wall. */
  look: string;
};

/** A tier's screen, which jumps down to where its logos go. */
function Poster({ tier, rank, accent, look }: PosterProps) {
  const { name, price, blocks } = tier;
  const size = rank === 0 ? "large" : rank < 3 ? "medium" : "small";

  return (
    <JumpLink
      href={`#${tierId(name)}`}
      style={inOrder(rank)}
      className={`terminal-screen poster flex min-w-0 flex-col cramped:col-span-6 ${accent} ${look}`}
    >
      <span
        className={`terminal-bar flex justify-between leading-none font-bold text-ink ${
          size === "small" ? "px-2 py-1.5 wide:px-3" : "px-3 py-2 wide:px-4"
        } ${nameSizes[size]}`}
      >
        {name}
        <span aria-hidden>▲</span>
      </span>
      <span
        className={`flex min-h-0 flex-1 flex-col ${
          size === "small" ? "p-2 wide:p-3" : "p-3 wide:p-4"
        }`}
      >
        <span
          className={`poster-price font-heading leading-none font-extrabold ${priceSizes[size]}`}
        >
          {price}
        </span>
        <PosterChart
          price={price}
          steepness={blocks}
          candles={size === "small" ? 10 : 18}
        />
      </span>
    </JumpLink>
  );
}

const nameSizes = {
  large: "text-[24px] wide:text-[30px]",
  medium: "text-[18px] wide:text-[24px]",
  small: "text-[15px] wide:text-[clamp(0.9375rem,1.3vw,1.1875rem)]",
};

const priceSizes = {
  large: "text-[50px] wide:text-[clamp(3.5rem,5.4vw,5rem)]",
  medium: "text-[28px] wide:text-[clamp(1.875rem,3vw,2.75rem)]",
  small: "text-[18px] wide:text-[clamp(1.0625rem,1.65vw,1.5rem)]",
};
