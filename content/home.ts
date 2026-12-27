export type FestEvent = {
  code: string;
  colour: string;
  name: [string, string];
  team: string;
  entry: string;
  /** Where "OPEN FILE" goes. Without it the label is not clickable. */
  href?: string;
};

export const events: FestEvent[] = [
  {
    code: "GAME",
    colour: "bg-pink",
    name: ["Game Over?", "The Growth Paradox"],
    team: "Team 2–4",
    entry: "Unstop, by 28 Dec",
  },
  {
    code: "EQTY",
    colour: "bg-blue",
    name: ["Equity Research", "Competition"],
    team: "Solo or 3–4",
    entry: "Unstop, by 28 Dec",
  },
  {
    code: "INSDR",
    colour: "bg-lilac",
    name: ["The Insider", "live on campus"],
    team: "Team 2–4",
    entry: "On the spot, 30–31 Jan",
  },
];

/**
 * `x` is how far along the run-up chart a date sits, in percent. Its text sits
 * `gap` chart units above the marker and starts or ends level with it.
 */
export const milestones = [
  {
    date: "10 Dec",
    label: "Sign-up opens",
    x: 1.81,
    align: "start",
    gap: 28,
  },
  {
    date: "28 Dec",
    label: "Closes, quiz opens",
    x: 34.54,
    align: "end",
    gap: 14,
  },
  {
    date: "3–4 Jan",
    label: "Results, Round 2",
    x: 45.45,
    align: "end",
    gap: 32,
  },
  {
    date: "10 Jan",
    label: "Submit",
    x: 58.18,
    align: "end",
    gap: 14,
  },
  {
    date: "15 Jan",
    label: "Final results",
    x: 67.28,
    align: "end",
    gap: 26,
  },
  {
    date: "30–31 Jan",
    label: "Fest weekend",
    x: 94.56,
    align: "end",
    gap: 24,
  },
] as const;

export const prizeSteps = [
  "Register on Unstop",
  "Build your team",
  "Show up and play",
];

/** Blocks is the height of each tier's stack in the design. */
export const sponsorTiers = [
  { name: "Bronze", price: "₹10K", blocks: 1 },
  { name: "Silver", price: "₹15K", blocks: 2 },
  { name: "Gold", price: "₹30K", blocks: 3 },
  { name: "Platinum", price: "₹50K", blocks: 4 },
  { name: "Associate", price: "₹75K", blocks: 6 },
  { name: "Title", price: "₹1L", blocks: 7 },
];

export const contacts = [
  { name: "Gopal", role: "Events", phone: "+91 83918 60676" },
  { name: "Mayank", role: "Events", phone: "+91 87007 08457" },
  { name: "Sourav", role: "Sponsorship", phone: "+91 62998 16901" },
];
