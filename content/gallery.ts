import type { StaticImageData } from "next/image";
import competitions1 from "@/public/images/gallery/competitions-1.png";
import competitions2 from "@/public/images/gallery/competitions-2.png";
import competitions3 from "@/public/images/gallery/competitions-3.png";
import competitions4 from "@/public/images/gallery/competitions-4.png";
import competitions5 from "@/public/images/gallery/competitions-5.png";
import featured from "@/public/images/gallery/featured.png";
import finotsav1 from "@/public/images/gallery/finotsav-3-1.png";
import finotsav2 from "@/public/images/gallery/finotsav-3-2.png";
import finotsav3 from "@/public/images/gallery/finotsav-3-3.png";
import onStage1 from "@/public/images/gallery/on-stage-1.png";
import onStage2 from "@/public/images/gallery/on-stage-2.png";
import onStage3 from "@/public/images/gallery/on-stage-3.png";
import placeholder260 from "@/public/images/gallery/placeholder-530x260.svg";
import placeholder380 from "@/public/images/gallery/placeholder-560x380.svg";
import placeholder420 from "@/public/images/gallery/placeholder-560x420.svg";

export type Photo = {
  image: StaticImageData;
  alt: string;
  /** Shown under the photo. Left out until real captions are supplied. */
  caption?: string;
};

export type PhotoRowContent = {
  title: string;
  /** Photo height in the 1440 design, in pixels. */
  height: number;
  photos: Photo[];
  /** Dashed box that fills the row up to PHOTOS_PER_ROW. */
  placeholder: StaticImageData;
};

export const PHOTOS_PER_ROW = 10;

export const featuredPhoto: Photo = {
  image: featured,
  alt: "Finance Club members together in a classroom",
};

export const photoRows: PhotoRowContent[] = [
  {
    title: "On stage",
    height: 420,
    placeholder: placeholder420,
    photos: [
      { image: onStage1, alt: "Riya Upreti speaking into a microphone" },
      { image: onStage2, alt: "Bhanu Pathak speaking into a microphone" },
      { image: onStage3, alt: "A speaker standing with a microphone" },
    ],
  },
  {
    title: "Competitions",
    height: 380,
    placeholder: placeholder380,
    photos: [
      { image: competitions1, alt: "Students in discussion around a desk" },
      { image: competitions2, alt: "Three students working through papers" },
      {
        image: competitions3,
        alt: "Students gathered around laptops in front of a projector screen",
      },
      { image: competitions4, alt: "A classroom full of participants" },
      { image: competitions5, alt: "Teams seated across a large classroom" },
    ],
  },
  {
    title: "Finotsav 3.0",
    height: 260,
    placeholder: placeholder260,
    photos: [
      { image: finotsav1, alt: "Thrilling Shark Tank Treasure Hunt artwork" },
      { image: finotsav2, alt: "Monopoly artwork" },
      { image: finotsav3, alt: "IPL Auction artwork" },
    ],
  },
];
