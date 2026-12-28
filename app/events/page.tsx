import type { Metadata } from "next";
import { Contacts } from "@/components/events/Contacts";
import { EventCards } from "@/components/events/EventCards";
import { Prizes } from "@/components/events/Prizes";
import { RevealOnScroll } from "@/components/home/RevealOnScroll";
import { LastEdition } from "@/components/LastEdition";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Events",
  description: "The events of Finotsav 4.0, 30–31 Jan 2027, NIT Rourkela",
};

export default function EventsPage() {
  return (
    <RevealOnScroll>
      <PageHero title="Events" intro="Pick a file" isLow />
      <EventCards />
      <Prizes />
      <div className="page-width pb-14 md:pb-20">
        <LastEdition />
      </div>
      <Contacts />
    </RevealOnScroll>
  );
}
