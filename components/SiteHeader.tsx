import Link from "next/link";
import { NavLink } from "./NavLink";
import { PauseButton } from "./PauseButton";

export function SiteHeader() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-10 text-glow-ink [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
      <div className="page-width flex flex-wrap items-start justify-between pt-5 roomy:gap-y-2 md:pt-[34px] xl:pr-[24px]">
        <Link
          href="/"
          className="py-1.5 font-heading text-[20px] font-bold whitespace-nowrap text-lime cramped:basis-[calc(100%-44px)] cramped:whitespace-normal zoomed:text-[8vw] enlarged:text-[17px] md:text-[22px]"
        >
          FINOTSAV 4.0
        </Link>
        <div className="-mt-1 -mr-[12px] roomy:order-last roomy:mr-0 roomy:ml-3">
          <PauseButton />
        </div>
        {/* The desktop columns reproduce the uneven link spacing in Figma. */}
        <nav
          aria-label="Main"
          className="flex w-full flex-wrap justify-between gap-x-2 text-[14px] font-bold max-[359px]:gap-x-1 max-[359px]:text-[13px] min-[390px]:text-[15px] roomy:ml-auto roomy:w-auto md:gap-4 md:text-[18px] lg:gap-8 xl:grid xl:grid-cols-[minmax(82px,auto)_minmax(100px,auto)_minmax(86px,auto)_minmax(96px,auto)_minmax(80px,auto)] xl:gap-x-4 xl:gap-y-0"
        >
          <NavLink href="/events">Events</NavLink>
          <NavLink href="/timeline">Timeline</NavLink>
          <NavLink href="/gallery">Gallery</NavLink>
          <NavLink href="/about">About us</NavLink>
          <NavLink href="/sponsors">Sponsors</NavLink>
        </nav>
      </div>
    </header>
  );
}
