"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  children: string;
};

export function NavLink({ href, children }: NavLinkProps) {
  const isCurrent = usePathname() === href;

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={`jolt py-2 whitespace-nowrap transition-colors hover:text-lime ${
        isCurrent ? "text-lime" : "text-paper"
      }`}
    >
      {children}
    </Link>
  );
}
