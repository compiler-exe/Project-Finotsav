import { events, type FestEvent } from "@/content/home";
import { inOrder } from "./order";
import { SectionHeading } from "./SectionHeading";

export function Events() {
  return (
    <section
      id="events"
      className="page-width flex flex-col gap-8 py-16 md:gap-10 md:py-[100px]"
    >
      <SectionHeading>Pick a file</SectionHeading>
      <ul className="grid gap-6 lg:grid-cols-3">
        {events.map((event, index) => (
          <EventCard key={event.code} {...event} order={index} />
        ))}
      </ul>
    </section>
  );
}

type EventCardProps = FestEvent & { order: number };

function EventCard({
  code,
  colour,
  name,
  team,
  entry,
  href,
  order,
}: EventCardProps) {
  return (
    <li
      data-reveal="deal"
      style={inOrder(order)}
      className={`card-artifact relative cut-corner-[56px] flex flex-col px-6 pt-6 pb-8 font-bold text-ink md:px-[30px] lg:min-h-[624px] lg:pb-12 ${colour}`}
    >
      <h3>
        <span className="block font-heading text-[42px] font-extrabold md:text-[56px]">
          {code}
        </span>
        <span className="mt-5 block text-[24px] md:mt-9 md:text-[30px] lg:text-[clamp(1.375rem,2.15vw,1.9375rem)]">
          {name[0]}
          <br />
          {name[1]}
        </span>
      </h3>
      <div className="mt-12 text-[20px] leading-[1.55] md:text-[26px] lg:mt-auto lg:text-[clamp(1.125rem,1.8vw,1.625rem)]">
        <p>{team}</p>
        <p>{entry}</p>
      </div>
      <OpenFile href={href} />
    </li>
  );
}

function OpenFile({ href }: Pick<FestEvent, "href">) {
  const className =
    "cut-corner-[15px] mt-7 self-start bg-ink py-3 pr-12 pl-[22px] text-[20px] text-lime md:text-[24px]";

  if (!href) return <span className={className}>OPEN FILE</span>;
  return (
    <a
      href={href}
      className={`${className} transition-colors hover:text-paper focus-visible:-outline-offset-6`}
    >
      OPEN FILE
    </a>
  );
}
