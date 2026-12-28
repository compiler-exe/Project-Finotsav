import { events } from "@/content/home";
import { EventCard } from "./EventCard";

export function EventCards() {
  return (
    // Clipped, as the cards swing in wider than a phone.
    <ul className="page-width grid overflow-x-clip grid-cols-1 gap-6 pb-20 md:pb-[120px] wide:grid-cols-3">
      {events.map((event, index) => (
        <EventCard key={event.code} {...event} order={index} />
      ))}
    </ul>
  );
}
