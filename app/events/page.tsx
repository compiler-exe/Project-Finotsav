import type { Metadata } from "next";
import { EventCards } from "@/components/events/EventCards";
import { Prizes } from "@/components/events/Prizes";
import { RevealOnScroll } from "@/components/home/RevealOnScroll";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Events",
  description: "The events of Finotsav 4.0, 30–31 Jan 2027, NIT Rourkela",
};

export default function EventsPage() {
  return (
    <RevealOnScroll>
      <PageHero title="Events" intro="Pick a file" />
      <EventCards />
      <Prizes />
    </RevealOnScroll>
  );
}
