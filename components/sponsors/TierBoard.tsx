"use client";

import type { PointerEvent } from "react";
import { sponsorBoard } from "@/content/sponsors";
import { TierCard } from "./TierCard";

/** Tells the card under the pointer where its highlight should sit. */
const moveHighlight = ({ target, clientX, clientY }: PointerEvent) => {
  if (!(target instanceof Element)) return;
  const card = target.closest<HTMLElement>(".tier-card");
  if (!card) return;
  const { left, top } = card.getBoundingClientRect();
  card.style.setProperty("--light-x", `${clientX - left}px`);
  card.style.setProperty("--light-y", `${clientY - top}px`);
};

export function TierBoard() {
  return (
    <ul
      onPointerMove={moveHighlight}
      className="page-width grid gap-4 md:grid-cols-6 md:gap-5"
    >
      {sponsorBoard.map((tier, index) => (
        <TierCard key={tier.name} tier={tier} rank={index} />
      ))}
    </ul>
  );
}
