import cityArt from "@/public/images/city-art.png";
import { GlitchText } from "./GlitchText";
import { ScreenEffects } from "./ScreenEffects";
import { TintedArt } from "./TintedArt";

type PageHeroProps = {
  title: string;
  intro: string;
  preload?: boolean;
  /** Lower on large screens, for a page whose content matters more. */
  isLow?: boolean;
};

export function PageHero({
  title,
  intro,
  preload = true,
  isLow = false,
}: PageHeroProps) {
  return (
    <section className={`relative isolate overflow-hidden sideways:min-h-0 ${
        isLow ? "" : "min-h-[380px] md:min-h-[460px]"
      }`}>
      <TintedArt image={cityArt} tintClassName="opacity-78" preload={preload} />
      <div className="absolute inset-0 -z-10 bg-linear-to-b/srgb from-ink/45 to-ink" />
      <ScreenEffects />
      <div className="page-width pt-[15.7ch] pb-6 zoomed:pt-[20ch] sideways:pt-[10.6ch] sideways:roomy:pt-[8.6ch] tablet:pt-[18.6ch]">
        <h1 className="font-heading text-[40px] zoomed:text-[15vw] enlarged:text-[8.4vw] md:text-[clamp(3.5rem,4.72vw,4.25rem)] font-extrabold xl:-ml-1">
          <GlitchText>{title}</GlitchText>
        </h1>
        <p className="mt-3 max-w-[640px] text-[18px] text-soft md:mt-[17px] md:text-[22px]">
          {intro}
        </p>
      </div>
    </section>
  );
}
