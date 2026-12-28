import type { StaticImageData } from "next/image";
import divyaDiptimanSahoo from "@/public/images/members/divya-diptiman-sahoo.webp";
import gopalAgarwal from "@/public/images/members/gopal-agarwal.webp";
import mayankNagar from "@/public/images/members/mayank-nagar.webp";
import rishikeshSahu from "@/public/images/members/rishikesh-sahu.webp";
import souravSharma from "@/public/images/members/sourav-sharma.webp";
import vedantDubey from "@/public/images/members/vedant-dubey.webp";

export type Member = { name: string; role: string; photo: StaticImageData };

/**
 * The slideshow on the About page, in this order: the executive body of
 * 2026–27. To change a member, put the photo in public/images/members, then
 * swap the photo, name and role. Photos are cropped to 4:5, so portrait ones
 * with some room around work best.
 */
export const members: Member[] = [
  { name: "Gopal Agarwal", role: "President", photo: gopalAgarwal },
  { name: "Mayank Nagar", role: "Vice President", photo: mayankNagar },
  { name: "Vedant Dubey", role: "Secretary", photo: vedantDubey },
  {
    name: "Divya Diptiman Sahoo",
    role: "Treasurer",
    photo: divyaDiptimanSahoo,
  },
  { name: "Rishikesh Sahu", role: "Manager", photo: rishikeshSahu },
  { name: "Sourav Sharma", role: "Creative Head", photo: souravSharma },
];
