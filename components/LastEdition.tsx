import { lastEdition } from "@/content/about";

/** How big the previous Finotsav was, for students deciding whether to come. */
export function LastEdition() {
  return (
    <section
      data-reveal="rise"
      className="flex flex-col gap-6 border-y border-lilac/30 py-8 md:gap-8 md:py-10"
    >
      <h2 className="font-heading text-[28px] zoomed:text-[11vw] enlarged:text-[6vw] font-extrabold text-pink md:text-[42px]">
        {lastEdition.title}
      </h2>
      <dl className="flex flex-wrap items-end gap-x-12 gap-y-6 lg:gap-x-20">
        {lastEdition.numbers.map(({ amount, label }, index) => (
          <div
            key={label}
            className={`flex max-w-full flex-col-reverse ${
              // Else the last number drops to a row of its own.
              index ? "" : "max-[554px]:basis-full"
            }`}
          >
            <dt className="text-[20px] font-bold md:text-[26px]">{label}</dt>
            <dd
              className={`font-heading leading-[1.1] font-extrabold ${
                index
                  ? "text-[clamp(2.25rem,5vw,4.5rem)] text-paper"
                  : "text-[clamp(4rem,11vw,9.5rem)] zoomed:text-[20vw] enlarged:text-[11vw] text-lime"
              }`}
            >
              {amount}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
