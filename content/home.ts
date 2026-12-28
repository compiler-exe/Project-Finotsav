export type FestEvent = {
  code: string;
  colour: string;
  /** The same colour for the small labels on the back of the card. */
  accent: string;
  name: [string, string];
  team: string;
  entry: string;
  /** The back of the card, worded as in the Finotsav 4.0 brochure. */
  summary: string;
  /** \u00a0 is a space, and \u2060 a join, that keeps a date on one line. */
  details: { label: string; value: string }[];
};

export const events: FestEvent[] = [
  {
    code: "GAME",
    colour: "bg-pink",
    accent: "text-pink",
    name: ["Game Over?", "The Growth Paradox"],
    team: "Team 2–4",
    entry: "Unstop, by 28 Dec",
    summary:
      "Strategy case competition: fix a gaming chain whose growth isn’t turning into profit.",
    details: [
      { label: "Registration", value: "10–28\u00a0Dec, on Unstop" },
      { label: "Round 1", value: "Quiz, 28\u00a0Dec – 2\u00a0Jan" },
      { label: "R1 results", value: "3\u00a0Jan" },
      { label: "Round 2", value: "Problem statement, 4\u00a0Jan" },
      { label: "Submit by", value: "10\u00a0Jan" },
      { label: "Final results", value: "15\u00a0Jan" },
      { label: "Team size", value: "2–4" },
    ],
  },
  {
    code: "EQTY",
    colour: "bg-blue",
    accent: "text-blue",
    name: ["Equity Research", "Competition"],
    team: "Solo or 3–4",
    entry: "Unstop, by 28 Dec",
    summary:
      "Equity research competition: a quiz round, then a problem statement to solve and submit.",
    details: [
      { label: "Registration", value: "10–28\u00a0Dec, on Unstop" },
      { label: "Round 1", value: "28\u00a0Dec – 2\u00a0Jan" },
      { label: "R1 results", value: "3\u00a0Jan" },
      { label: "Round 2", value: "Problem statement, 4\u00a0Jan" },
      { label: "Submit by", value: "10\u00a0Jan" },
      { label: "Final results", value: "15\u00a0Jan" },
      { label: "Team size", value: "Solo or 3–4" },
    ],
  },
  {
    code: "INSDR",
    colour: "bg-lilac",
    accent: "text-lilac",
    name: ["The Insider", "live on campus"],
    team: "Team 2–4",
    entry: "On the spot, 30–31 Jan",
    summary:
      "An offline event on campus on 30\u2060–\u206031\u00a0Jan. Register on the spot.",
    details: [
      { label: "Dates", value: "30–31\u00a0Jan" },
      { label: "Mode", value: "Offline" },
      { label: "Team size", value: "2–4" },
      { label: "Registration", value: "On the spot" },
    ],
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
    // The chart breaks the line here. On phones it is a space.
    label: "Sign-up closes,\nquiz opens",
    x: 34.54,
    align: "end",
    gap: 9,
  },
  {
    date: "3–4 Jan",
    label: "Results, Round 2",
    x: 45.45,
    align: "end",
    gap: 44,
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
  "Register on Unstop or on the spot",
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
