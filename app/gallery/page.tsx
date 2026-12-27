import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { GalleryContent } from "./GalleryContent";

const intro =
  "Moments from Finance Club talks, competitions and past editions of Finotsav.";

export const metadata: Metadata = { title: "Gallery", description: intro };

export default function GalleryPage() {
  return (
    <>
      <PageHero title="Gallery" intro={intro} />
      <GalleryContent />
    </>
  );
}
