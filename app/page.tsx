import type { Metadata } from "next";
import { Contact } from "@/components/home/Contact";
import { Events } from "@/components/home/Events";
import { Opening } from "@/components/home/Opening";
import { Prizes } from "@/components/home/Prizes";
import { RevealOnScroll } from "@/components/home/RevealOnScroll";
import { Sponsors } from "@/components/home/Sponsors";

export const metadata: Metadata = {
  description: "TRADE THE FUTURE. HACK THE MARKET. 30–31 JAN 2027, NIT ROURKELA",
};

export default function HomePage() {
  return (
    <RevealOnScroll>
      <Opening />
      <Events />
      <Prizes />
      <Sponsors />
      <Contact />
    </RevealOnScroll>
  );
}
