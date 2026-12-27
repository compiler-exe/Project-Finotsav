import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { activities, legacy, speakers } from "@/content/about";
import groupPhoto from "@/public/images/about/group-photo.png";

const intro =
  "The Finance Club of NIT Rourkela, and the people and events that got us here.";

export const metadata: Metadata = { title: "About us", description: intro };

export default function AboutPage() {
  return (
    <>
      <PageHero title="About us" intro={intro} />
      <div className="page-width flex flex-col gap-16 pt-6 pb-20 md:gap-[110px] md:pt-10 md:pb-[120px]">
        <WhoWeAre />
        <WhatWeDo />
        <Vision />
        <Legacy />
        <PastSpeakers />
      </div>
    </>
  );
}

function WhoWeAre() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[590fr_580fr] lg:gap-[70px]">
      <div className="flex flex-col gap-[22px] text-[18px] leading-[1.5] md:text-[22px]">
        <h2 className="font-heading text-[28px] leading-[1.18] font-extrabold text-pink md:text-[42px] lg:text-[34px] xl:text-[42px]">
          Money and markets, made easy to understand
        </h2>
        <p className="max-w-[560px]">
          The Finance Club is NIT Rourkela&apos;s student community for all
          things money and markets. We&apos;re part of the Technical Society of
          the Student Activity Centre (SAC).
        </p>
        <p className="max-w-[560px] text-soft">
          From your first budget to your first trade, we help you learn by
          doing.
        </p>
      </div>
      <Image
        src={groupPhoto}
        alt="Finance Club members together in a classroom"
        sizes="(min-width: 1440px) 580px, (min-width: 1024px) 45vw, 100vw"
        className="h-auto w-full"
      />
    </section>
  );
}

function WhatWeDo() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {activities.map(({ title, text }) => (
        <li
          key={title}
          className="flex flex-col gap-3 bg-card px-[26px] pt-7 pb-8"
        >
          <h3 className="text-[24px] font-bold text-lime md:text-[26px]">
            {title}
          </h3>
          <p className="text-[18px] leading-[1.45] md:text-[20px]">{text}</p>
        </li>
      ))}
    </ul>
  );
}

function Vision() {
  return (
    <section className="flex flex-col gap-3 bg-wine px-6 py-10 md:px-[60px] md:py-14">
      <h2 className="text-[20px] font-bold text-lilac md:text-[22px]">
        Our vision
      </h2>
      <p className="max-w-[1100px] font-heading text-[26px] leading-[1.2] font-extrabold md:text-[40px]">
        Empowering financial literacy, one step at a time.
      </p>
    </section>
  );
}

function Legacy() {
  return (
    <section>
      <h2 className="font-heading text-[34px] font-extrabold text-pink md:text-[56px]">
        Our legacy
      </h2>
      <p className="mb-9 max-w-[700px] text-[18px] leading-[1.5] text-soft md:text-[22px]">
        What we have been building since 2021, year by year.
      </p>
      <ol>
        {legacy.map(({ year, colour, entries }) => (
          <li
            key={year}
            className="grid gap-6 border-t border-lilac/30 py-9 lg:grid-cols-[330px_1fr] lg:gap-[60px] lg:py-12"
          >
            <h3
              className={`font-heading text-[52px] font-extrabold md:text-[84px] ${colour}`}
            >
              {year}
            </h3>
            <ul className="flex max-w-[840px] flex-col gap-[26px]">
              {entries.map(({ title, text }) => (
                <li key={title} className="flex flex-col gap-1.5">
                  <h4 className="text-[22px] font-bold md:text-[27px]">
                    {title}
                  </h4>
                  <p className="text-[18px] leading-[1.45] text-pretty text-soft md:text-[21px] md:leading-[30px] md:text-wrap">
                    {text}
                  </p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PastSpeakers() {
  return (
    <section className="flex flex-col gap-8">
      <h2 className="font-heading text-[28px] font-extrabold text-pink md:text-[42px]">
        Some of the people who came
      </h2>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {speakers.map(({ name, detail, portrait }) => (
          <li key={name} className="flex flex-col gap-1.5">
            <Image
              src={portrait}
              alt={`Portrait of ${name}`}
              sizes="(min-width: 1024px) 232px, (min-width: 640px) 33vw, 50vw"
              className="h-auto w-full"
            />
            <h3 className="text-[20px] font-bold md:text-[22px]">{name}</h3>
            <p className="text-[17px] text-lilac md:text-[19px]">{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
