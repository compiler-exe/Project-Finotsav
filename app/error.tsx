"use client";

import { CutAction } from "@/components/CutAction";
import { PageHero } from "@/components/PageHero";

/** Takes the place of a page that breaks. The header and footer stay. */
export default function PageError({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <PageHero
        title="Trading halted"
        intro="Something went wrong on this page."
      />
      <div className="page-width flex flex-wrap gap-5 pt-6 pb-20 text-[20px] font-bold md:text-[26px]">
        <CutAction onClick={() => retry()} variant="solid">
          Try again
        </CutAction>
        <CutAction href="/" variant="outline">
          Home page
        </CutAction>
      </div>
    </div>
  );
}
