import cityArt from "@/public/images/city-art.png";
import { CutAction } from "../CutAction";
import { GlitchText } from "../GlitchText";
import { ScreenEffects } from "../ScreenEffects";
import { TintedArt } from "../TintedArt";

export function Opening() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden lg:min-h-[max(720px,100svh)]">
      <div className="power-on absolute inset-0 -z-10">
        <div className="city-drift absolute inset-0">
          <City preload />
        </div>
        {/* A second copy, shown only in thin slices that slip sideways. */}
        <div
          aria-hidden
          className="city-tear absolute inset-0 motion-reduce:hidden"
        >
          <City />
        </div>
      </div>
      <ScreenEffects />
      <div
        aria-hidden
        // The section clips this. Clipping a tilted layer itself is slow.
        className="absolute -inset-[12%] -z-10 rotate-8 opacity-30 motion-reduce:hidden"
      >
        <div className="rain absolute inset-x-0 top-0 -bottom-[480px] will-change-transform" />
      </div>
      {/* Keeps the text readable where the art is cropped on narrow screens. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r/srgb from-ink/75 to-ink/20 lg:hidden" />
      <div className="page-width flex flex-1 flex-col justify-center pt-32 pb-14 lg:pt-28 lg:pb-10">
        <h1 className="opening-title -ml-[0.04em] font-heading text-[clamp(2.5rem,13.4vw,5.5rem)] leading-[1.24] font-extrabold [text-shadow:0.068em_0.054em_0_var(--color-pink)] lg:text-[clamp(5.5rem,10.28vw,9.25rem)]">
          <GlitchText>FINOTSAV</GlitchText>
        </h1>
        <p className="opening-rise mt-1 [--delay:1150ms] text-[20px] font-bold md:text-[34px]">
          TRADE THE FUTURE. HACK THE MARKET.
        </p>
        <div className="opening-rise mt-8 flex [--delay:1300ms] flex-col items-start gap-4 text-[20px] font-bold sm:flex-row sm:gap-6 md:text-[26px]">
          <CutAction href="#events" variant="solid">
            SEE THE EVENTS
          </CutAction>
          <CutAction href="#contact" variant="outline">
            BECOME A SPONSOR
          </CutAction>
        </div>
      </div>
      <div className="opening-band bg-pink text-[20px] font-bold text-ink [--step-at:220px] md:text-[28px] lg:stepped-band lg:text-[clamp(1.25rem,1.95vw,1.75rem)]">
        <div className="page-width flex flex-col gap-1 py-4 lg:h-24 lg:flex-row lg:justify-between lg:py-0">
          <p className="lg:pt-[34px]">
            30–31 JAN 2027 <span className="mx-2 md:mx-4">/</span> NIT ROURKELA
          </p>
          <p className="text-wine lg:w-[calc(50%-260px)] lg:pt-[18px] lg:whitespace-nowrap">
            SIGN-UP CLOSES 28 DEC
          </p>
        </div>
      </div>
    </section>
  );
}

function City({ preload }: { preload?: boolean }) {
  return (
    <TintedArt
      image={cityArt}
      imageClassName="max-md:object-[72%]"
      tintClassName="opacity-78"
      preload={preload}
    />
  );
}
