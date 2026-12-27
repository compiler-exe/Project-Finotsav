import type { ReactNode } from "react";

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-heading text-[34px] font-extrabold text-pink md:text-[56px]">
      {children}
    </h2>
  );
}
