import { contacts } from "@/content/home";
import { inOrder } from "../home/order";
import { SectionHeading } from "../home/SectionHeading";

/** Who to call about the events. */
export function Contacts() {
  return (
    <section className="page-width flex flex-col gap-8 pt-6 pb-20 md:gap-10 md:pb-[120px]">
      <SectionHeading>Get in touch</SectionHeading>
      <ul className="grid gap-5 wide:grid-cols-2 wide:gap-6">
        {contacts
          .filter(({ role }) => role === "Events")
          .map(({ name, role, phone }, index) => (
            <li
              key={name}
              data-reveal="slide"
              style={inOrder(index)}
              className="hover-card cut-corner-[34px] flex flex-wrap items-center justify-between max-[389px]:flex-col max-[389px]:items-start gap-x-6 gap-y-2 bg-wine px-6 py-5 md:px-[30px]"
            >
              <div>
                <h3 className="text-[26px] font-bold text-lime md:text-[36px]">
                  {name}
                </h3>
                <p className="text-[19px] text-lilac md:text-[24px]">{role}</p>
              </div>
              <a
                href={`tel:${phone.replaceAll(" ", "")}`}
                className="py-2 text-[20px] font-bold transition-colors hover:text-lime focus-visible:outline-offset-0 md:text-[28px] lg:text-[clamp(1.25rem,1.95vw,1.75rem)]"
              >
                {phone}
              </a>
            </li>
          ))}
      </ul>
    </section>
  );
}
