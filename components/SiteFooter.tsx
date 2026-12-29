import { socialLinks } from "@/content/site";
import { NavLink } from "./NavLink";

export function SiteFooter() {
  return (
    <footer className="bg-wine text-[18px] font-bold">
      <div className="page-width flex flex-col gap-4 py-7 lg:flex-row lg:items-center lg:justify-between">
        <p>Finance Club, NIT Rourkela</p>
        <nav aria-label="Legal" className="flex flex-wrap *:whitespace-normal gap-x-4 gap-y-2 min-[360px]:gap-x-8">
          <NavLink href="/privacy">Privacy policy</NavLink>
          <NavLink href="/terms">Terms of service</NavLink>
        </nav>
        <nav aria-label="Social media" className="flex flex-wrap gap-x-8 gap-y-2">
          {socialLinks.map(({ name, href }) => (
            <a
              key={name}
              href={href}
              className="jolt py-2 transition-colors hover:text-lime"
            >
              {name}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
