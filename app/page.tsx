import type { Metadata } from "next";
import { Landing } from "@/components/home/Landing";

export const metadata: Metadata = {
  description: "TRADE THE FUTURE. HACK THE MARKET. 30–31 JAN 2027, NIT ROURKELA",
};

export default function HomePage() {
  return <Landing />;
}
