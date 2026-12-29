import type { Metadata } from "next";
import { FestDetails } from "@/components/home/FestDetails";
import { Landing } from "@/components/home/Landing";
import { Opening } from "@/components/home/Opening";

export const metadata: Metadata = {
  description: "TRADE THE FUTURE. HACK THE MARKET. 30–31 JAN 2027, NIT ROURKELA",
};

export default function HomePage() {
  return (
    <>
      <Opening />
      <Landing />
      <FestDetails />
    </>
  );
}
