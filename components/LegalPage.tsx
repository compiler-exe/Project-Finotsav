import { PageHero } from "./PageHero";

export type LegalSection = {
  heading: string;
  text: string;
  points?: string[];
};

type LegalPageProps = {
  title: string;
  intro: string;
  lastUpdated: string;
  sections: LegalSection[];
};

export function LegalPage({
  title,
  intro,
  lastUpdated,
  sections,
}: LegalPageProps) {
  return (
    <>
      <PageHero title={title} intro={intro} />
      <div className="page-width flex flex-col gap-10 pt-6 pb-20 md:gap-12 md:pb-24">
        <p className="text-[17px] text-lilac md:text-[18px]">
          Last updated: {lastUpdated}
        </p>
        {sections.map(({ heading, text, points }) => (
          <section
            key={heading}
            className="flex flex-col gap-3.5 text-[18px] leading-[1.55] md:text-[20px]"
          >
            <h2 className="font-heading text-[24px] leading-[normal] font-bold text-pink md:text-[30px]">
              {heading}
            </h2>
            <p className="max-w-[760px]">{text}</p>
            {points && (
              <ul className="max-w-[760px] list-disc pl-[30px] marker:text-[14px]">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
