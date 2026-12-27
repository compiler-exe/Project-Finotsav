import cityArt from "@/public/images/city-art.png";
import { GlitchText } from "./GlitchText";
import { ScreenEffects } from "./ScreenEffects";
import { TintedArt } from "./TintedArt";

type PageHeroProps = {
  title: string;
  intro: string;
  preload?: boolean;
};

export function PageHero({ title, intro, preload = true }: PageHeroProps) {
  return (
    <section className="relative isolate h-[380px] overflow-hidden md:h-[460px]">
      <TintedArt image={cityArt} tintClassName="opacity-78" preload={preload} />
      <div className="absolute inset-0 -z-10 bg-linear-to-b/srgb from-ink/45 to-ink" />
      <ScreenEffects />
      <div className="page-width pt-[160px] md:pt-[190px]">
        <h1 className="font-heading text-[clamp(2rem,4.72vw,4.25rem)] font-extrabold xl:-ml-1">
          <GlitchText>{title}</GlitchText>
        </h1>
        <p className="mt-3 max-w-[640px] text-[18px] text-soft md:mt-[17px] md:text-[22px]">
          {intro}
        </p>
      </div>
    </section>
  );
}
