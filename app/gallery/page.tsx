import type { Metadata } from "next";
import { Gallery } from "@/components/gallery/Gallery";

const title = "Gallery";
const intro =
  "Moments from Finance Club talks, competitions and past editions of Finotsav.";

export const metadata: Metadata = { title, description: intro };

export default function GalleryPage() {
  return <Gallery title={title} intro={intro} />;
}
