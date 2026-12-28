import type { StaticImageData } from "next/image";
import placeholder1 from "@/public/images/members/placeholder-1.webp";
import placeholder2 from "@/public/images/members/placeholder-2.webp";
import placeholder3 from "@/public/images/members/placeholder-3.webp";
import placeholder4 from "@/public/images/members/placeholder-4.webp";

export type Member = { name: string; role: string; photo: StaticImageData };

/**
 * The slideshow on the About page, in this order. These are stand-ins: put the
 * real photos in public/images/members, then swap the photo, name and role.
 * Photos are cropped to 4:5, so portrait ones with some room around work best.
 */
export const members: Member[] = [
  { name: "Member name", role: "Role", photo: placeholder1 },
  { name: "Member name", role: "Role", photo: placeholder2 },
  { name: "Member name", role: "Role", photo: placeholder3 },
  { name: "Member name", role: "Role", photo: placeholder4 },
];
