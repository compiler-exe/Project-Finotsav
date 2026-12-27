import type { StaticImageData } from "next/image";
import competitions1 from "@/public/images/gallery/competitions-1.png";
import competitions2 from "@/public/images/gallery/competitions-2.png";
import competitions3 from "@/public/images/gallery/competitions-3.png";
import competitions4 from "@/public/images/gallery/competitions-4.png";
import finotsav1 from "@/public/images/gallery/finotsav-3-1.png";
import finotsav2 from "@/public/images/gallery/finotsav-3-2.png";
import finotsav3 from "@/public/images/gallery/finotsav-3-3.png";
import onStage1 from "@/public/images/gallery/on-stage-1.png";
import onStage2 from "@/public/images/gallery/on-stage-2.png";
import onStage3 from "@/public/images/gallery/on-stage-3.png";

export type Photo = {
  image: StaticImageData;
  /** Describes the picture for people who cannot see it. */
  alt: string;
};

export type GallerySlot = {
  tag: string;
  caption: string;
  /** Leave out to show an empty "Photo goes here" card. */
  photo?: Photo;
};

/**
 * The ten gallery cards, in the order they fly past.
 *
 * To swap a photo: put the file in public/images/gallery, import it above and
 * use it here. Any shape works.
 */
export const gallerySlots: GallerySlot[] = [
  {
    tag: "On stage",
    caption: "Caption",
    photo: { image: onStage1, alt: "Riya Upreti speaking into a microphone" },
  },
  {
    tag: "On stage",
    caption: "Caption",
    photo: { image: onStage2, alt: "Bhanu Pathak speaking into a microphone" },
  },
  {
    tag: "On stage",
    caption: "Caption",
    photo: { image: onStage3, alt: "A speaker standing with a microphone" },
  },
  {
    tag: "Competitions",
    caption: "Caption",
    photo: { image: competitions1, alt: "Students in discussion around a desk" },
  },
  {
    tag: "Competitions",
    caption: "Caption",
    photo: {
      image: competitions2,
      alt: "Three students working through papers",
    },
  },
  {
    tag: "Competitions",
    caption: "Caption",
    photo: {
      image: competitions3,
      alt: "Students gathered around laptops in front of a projector screen",
    },
  },
  {
    tag: "Competitions",
    caption: "Caption",
    photo: { image: competitions4, alt: "A classroom full of participants" },
  },
  {
    tag: "Finotsav 3.0",
    caption: "Caption",
    photo: {
      image: finotsav1,
      alt: "Thrilling Shark Tank Treasure Hunt artwork",
    },
  },
  {
    tag: "Finotsav 3.0",
    caption: "Caption",
    photo: { image: finotsav2, alt: "Monopoly artwork" },
  },
  {
    tag: "Finotsav 3.0",
    caption: "Caption",
    photo: { image: finotsav3, alt: "IPL Auction artwork" },
  },
];
