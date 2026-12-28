import type { Metadata } from "next";
import { CutAction } from "@/components/CutAction";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageHero title="404" intro="Page not found" />
      <div className="page-width flex pt-6 pb-20 text-[20px] font-bold md:text-[26px]">
        <CutAction href="/" variant="solid">
          Home page
        </CutAction>
      </div>
    </>
  );
}
