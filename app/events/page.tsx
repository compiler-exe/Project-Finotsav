import type { Metadata } from "next";
import { EventCards } from "@/components/events/EventCards";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Events",
  description: "The events of Finotsav 4.0, 30–31 Jan 2027, NIT Rourkela",
};

export default function EventsPage() {
  return (
    <>
      <PageHero title="Events" intro="Pick a file" />
      <EventCards />
    </>
  );
}
