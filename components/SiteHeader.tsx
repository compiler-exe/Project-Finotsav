import Link from "next/link";
import { NavLink } from "./NavLink";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-10">
      <div className="page-width flex flex-col gap-2 pt-5 md:flex-row md:items-start md:justify-between md:pt-[34px] xl:pr-[80px]">
        <Link
          href="/"
          className="py-1.5 font-heading text-[20px] font-bold whitespace-nowrap text-lime md:text-[22px]"
        >
          FINOTSAV 4.0
        </Link>
        {/* The desktop columns reproduce the uneven link spacing in Figma. */}
        <nav
          aria-label="Main"
          className="flex flex-wrap justify-between gap-x-2 text-[14px] font-bold min-[390px]:text-[15px] md:gap-8 md:text-[18px] xl:grid xl:grid-cols-[98px_116px_102px_112px_80px] xl:gap-0"
        >
          <NavLink href="/#events">Events</NavLink>
          <NavLink href="/timeline">Timeline</NavLink>
          <NavLink href="/gallery">Gallery</NavLink>
          <NavLink href="/about">About us</NavLink>
          <NavLink href="/#sponsors">Sponsors</NavLink>
        </nav>
      </div>
    </header>
  );
}
