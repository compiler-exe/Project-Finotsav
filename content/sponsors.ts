import type { StaticImageData } from "next/image";
import { sponsorTiers } from "./home";

export type Sponsor = {
  name: string;
  logo: StaticImageData;
};

/**
 * Add each sponsor under its tier once confirmed, with its logo imported from
 * public/images/sponsors. A tier with no sponsors shows a blank panel.
 */
const sponsorsByTier: Record<string, Sponsor[]> = {
  Title: [],
  Associate: [],
  Platinum: [],
  Gold: [],
  Silver: [],
  Bronze: [],
};

/** Highest tier first. */
export const sponsorBoard = sponsorTiers
  .map((tier) => ({ ...tier, sponsors: sponsorsByTier[tier.name] ?? [] }))
  .reverse();

export type BoardTier = (typeof sponsorBoard)[number];

/** The address of a tier on the sponsors page. */
export const tierId = (name: string) => name.toLowerCase();

/** The tallest stack, which every tier's meter is measured against. */
export const MAX_BLOCKS = Math.max(...sponsorTiers.map(({ blocks }) => blocks));
