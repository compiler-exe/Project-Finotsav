import type { Metadata } from "next";
import { RevealOnScroll } from "@/components/home/RevealOnScroll";
import { ContactBar } from "@/components/sponsors/ContactBar";
import { PosterWall } from "@/components/sponsors/PosterWall";
import { TickerTape } from "@/components/sponsors/TickerTape";
import { TierBoard } from "@/components/sponsors/TierBoard";

export const metadata: Metadata = {
  title: "Sponsors",
  description: "Sponsor tiers for Finotsav 4.0, 30–31 Jan 2027, NIT Rourkela",
};

export default function SponsorsPage() {
  return (
    <RevealOnScroll>
      <PosterWall />
      <TickerTape />
      {/* The contact bar floats only while this part is on screen. */}
      <section className="pt-10 md:pt-16">
        <TierBoard />
        <ContactBar />
      </section>
    </RevealOnScroll>
  );
}
