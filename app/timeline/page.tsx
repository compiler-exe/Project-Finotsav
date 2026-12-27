import type { Metadata } from "next";
import { Timeline } from "@/components/timeline/Timeline";

export const metadata: Metadata = {
  title: "Timeline",
  description: "The run-up to Finotsav 4.0, 30–31 Jan 2027, NIT Rourkela",
};

export default function TimelinePage() {
  return <Timeline />;
}
