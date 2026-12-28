import { events, type FestEvent } from "@/content/home";
import { inOrder } from "../home/order";

export function EventCards() {
  return (
    <ul className="page-width grid grid-cols-1 gap-6 pb-20 md:pb-[120px] wide:grid-cols-3">
      {events.map((event, index) => (
        <EventCard key={event.code} {...event} order={index} />
      ))}
    </ul>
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
      // Already "shown", so the cards are dealt as the page opens.
      data-reveal="deal"
      data-shown="yes"
      style={inOrder(order)}
      className={`card-artifact relative cut-corner-[56px] flex flex-col px-6 pt-6 pb-8 font-bold text-ink md:px-[30px] wide:min-h-[470px] wide:pb-12 ${colour}`}
    >
      <h2>
        <span className="block font-heading text-[42px] font-extrabold zoomed:text-[9vw] enlarged:text-[7vw] md:text-[56px]">
          {code}
        </span>
        <span className="mt-5 block text-[24px] enlarged:text-[6vw] md:mt-9 md:text-[30px] lg:text-[clamp(1.375rem,2.15vw,1.9375rem)]">
          {name[0]}
          <br />
          {name[1]}
        </span>
      </h2>
      <div className="mt-12 text-[20px] leading-[1.55] md:text-[26px] wide:mt-auto lg:text-[clamp(1.125rem,1.8vw,1.625rem)]">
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
