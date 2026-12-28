import Image from "next/image";
import { prizeSteps } from "@/content/home";
import finotsavNote from "@/public/images/home/finotsav-note.png";
import { GlitchText } from "../GlitchText";
import { inOrder } from "../home/order";

export function Prizes() {
  return (
    <section id="prizes">
      <h2 className="bg-wine text-[24px] font-bold text-lime md:text-[40px]">
        <span data-reveal="wipe" className="page-width block py-5 md:py-[26px]">
          PRIZE POOL / FILE 4.0
        </span>
      </h2>
      <div className="page-width overflow-x-clip pt-12 pb-16 md:pt-[66px] md:pb-[70px]">
        <div className="grid items-center gap-14 wide:grid-cols-[560fr_620fr] wide:gap-[60px]">
          <div className="min-w-0">
            <p
              data-reveal="stamp"
              className="cut-corner-[clamp(16px,2.3vw,32px)] -ml-2 w-fit max-w-full bg-lime px-3 font-heading text-[clamp(3.5rem,16vw,8rem)] zoomed:text-[14vw] min-[300px]:cramped:text-[11vw] enlarged:text-[8vw] enlarged-tablet:text-[8vw] sideways:text-[9vw] leading-[1.16] font-extrabold text-ink md:-ml-4 md:px-5 lg:text-[clamp(5rem,8.9vw,8rem)]">
              <GlitchText>₹1.5L+</GlitchText>
            </p>
            <p data-reveal="rise" className="mt-6 max-w-[560px] text-[20px] md:text-[30px]">
              Cash prizes, certificates and goodies across every event.
            </p>
            <ol className="mt-9 flex flex-col gap-4 text-[22px] font-bold md:mt-12 md:gap-6 md:text-[34px]">
              {prizeSteps.map((step, index) => (
                <li
                  key={step}
                  data-reveal="slide"
                  style={inOrder(index)}
                  className="flex gap-5 md:gap-6">
                  <span className="min-w-[1.35em] shrink-0 whitespace-nowrap text-pink">
                    0{index + 1}
                  </span>
                  <span className="text-balance">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <Image
            data-reveal="swoop"
            src={finotsavNote}
            alt="A Finotsav 4.0 banknote"
            sizes="(min-width: 1024px) 620px, 100vw"
            className="mx-auto h-auto w-[92%] max-w-[620px] -rotate-6 lg:w-full"
          />
        </div>
        <div data-reveal="wipe" className="mt-14 h-14 w-full max-w-[774px] bg-[repeating-linear-gradient(90deg,var(--color-paper)_0_4px,transparent_4px_10px,var(--color-paper)_10px_22px,transparent_22px_28px,var(--color-paper)_28px_32px,transparent_32px_38px,var(--color-paper)_38px_46px,transparent_46px_52px)] md:h-[76px]" />
      </div>
    </section>
  );
}
