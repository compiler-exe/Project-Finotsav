import Image from "next/image";
import { contacts } from "@/content/home";
import groupPhoto from "@/public/images/about/group-photo.png";
import { inOrder } from "./order";
import { SectionHeading } from "./SectionHeading";

export function Contact() {
  return (
    <section id="contact">
      <div className="page-width flex flex-col gap-8 pt-16 pb-16 md:gap-10 md:pt-[100px] md:pb-20">
        <SectionHeading>Get in touch</SectionHeading>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-11">
          <ul className="flex flex-col gap-5">
            {contacts.map(({ name, role, phone }, index) => (
              <li
                key={name}
                data-reveal="slide"
                style={inOrder(index)}
                className="cut-corner-[34px] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-wine px-6 py-5 md:px-[30px] lg:h-[134px]"
              >
                <div>
                  <h3 className="text-[26px] font-bold text-lime md:text-[36px]">
                    {name}
                  </h3>
                  <p className="text-[19px] text-lilac md:text-[24px]">
                    {role}
                  </p>
                </div>
                <a
                  href={`tel:${phone.replaceAll(" ", "")}`}
                  className="py-2 text-[20px] font-bold whitespace-nowrap transition-colors hover:text-lime focus-visible:outline-offset-0 md:text-[28px] lg:text-[clamp(1.25rem,1.95vw,1.75rem)]"
                >
                  {phone}
                </a>
              </li>
            ))}
          </ul>
          <Image
            data-reveal="wipe"
            src={groupPhoto}
            alt="Finance Club members together in a classroom"
            sizes="(min-width: 1024px) 600px, 100vw"
            className="h-auto w-full"
          />
        </div>
      </div>
      <div className="stepped-band bg-wine [--step-at:-120px] max-lg:[--step-at:40px]">
        <p className="page-width pt-11 pb-3 text-[22px] font-bold text-lime md:text-[34px]">
          SEE YOU AT FINOTSAV 4.0
        </p>
      </div>
    </section>
  );
}
