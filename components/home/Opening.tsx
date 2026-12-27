import cityArt from "@/public/images/city-art.png";
import { TintedArt } from "../TintedArt";

export function Opening() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden lg:min-h-[max(720px,100svh)]">
      <TintedArt
        image={cityArt}
        imageClassName="max-md:object-[72%]"
        tintClassName="opacity-78"
        preload
      />
      {/* Keeps the text readable where the art is cropped on narrow screens. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r/srgb from-ink/75 to-ink/20 lg:hidden" />
      <div className="page-width flex flex-1 flex-col justify-center pt-32 pb-14 lg:pt-28 lg:pb-10">
        <h1 className="-ml-[0.04em] font-heading text-[clamp(2.5rem,13.4vw,5.5rem)] leading-[1.24] font-extrabold [text-shadow:0.068em_0.054em_0_var(--color-pink)] lg:text-[clamp(5.5rem,10.28vw,9.25rem)]">
          FINOTSAV
        </h1>
        <p className="mt-1 text-[20px] font-bold md:text-[34px]">
          TRADE THE FUTURE. HACK THE MARKET.
        </p>
        <div className="mt-8 flex flex-col items-start gap-4 text-[20px] font-bold sm:flex-row sm:gap-6 md:text-[26px]">
          <a
            href="#events"
            className="cut-corner-[20px] bg-lime px-7 py-[19px] text-ink transition-colors hover:bg-paper focus-visible:-outline-offset-6 focus-visible:outline-ink"
          >
            SEE THE EVENTS
          </a>
          <a
            href="#contact"
            className="group cut-corner-[20px] bg-pink p-[3px] focus-visible:-outline-offset-6"
          >
            <span className="cut-corner-[19px] block bg-ink px-[25px] py-4 text-pink transition-colors group-hover:text-paper">
              BECOME A SPONSOR
            </span>
          </a>
        </div>
      </div>
      <div className="bg-pink text-[20px] font-bold text-ink [--step-at:220px] md:text-[28px] lg:stepped-band lg:text-[clamp(1.25rem,1.95vw,1.75rem)]">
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
