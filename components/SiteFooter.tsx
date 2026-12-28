import { NavLink } from "./NavLink";

export function SiteFooter() {
  return (
    <footer className="bg-wine text-[18px] font-bold">
      <div className="page-width flex flex-col gap-4 py-7 md:flex-row md:items-center md:justify-between">
        <p>Finance Club, NIT Rourkela</p>
        <nav aria-label="Legal" className="flex flex-wrap *:whitespace-normal gap-x-4 gap-y-2 min-[360px]:gap-x-8">
          <NavLink href="/privacy">Privacy policy</NavLink>
          <NavLink href="/terms">Terms of service</NavLink>
        </nav>
      </div>
    </footer>
  );
}
