/**
 * The maths of the fly-through. Distance is counted in steps: one step is the
 * gap between two cards, and card `index` is in focus at step `index + LEAD_IN`.
 */

export const PERSPECTIVE = 1000;
const DEPTH_GAP = 1400;
const LEAD_IN = 1;
const LEAD_OUT = 1.4;

export type Viewport = { width: number; height: number };

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(Math.max(value, min), max);

/** 0 at `from`, 1 at `to`, and a straight line between. Works either way. */
export const ramp = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from));

export const totalSteps = (cards: number) => cards - 1 + LEAD_IN + LEAD_OUT;

export const stepForCard = (index: number) => index + LEAD_IN;

/** The card in focus, or null on the title and end screens. */
export const cardAtStep = (step: number, cards: number) => {
  const index = Math.round(step - LEAD_IN);
  return index >= 0 && index < cards ? index : null;
};

export const titleOpacity = (step: number) => ramp(step, 0.65, 0.15);

/** For a card with no room beside the title: it waits until that has gone. */
export const crowdedOpacity = (step: number) => ramp(step, 0.65, 0.9);

export const endOpacity = (step: number, cards: number) =>
  ramp(step, stepForCard(cards - 1) + 0.4, stepForCard(cards - 1) + 0.95);

export const cardPose = (
  index: number,
  step: number,
  { width, height }: Viewport,
) => {
  const isPhone = width < 768;
  const side = index % 2 === 0 ? 1 : -1;
  // Negative while the card is ahead, 0 in focus, positive once it is passing.
  const distance = step - stepForCard(index);

  const opacity =
    distance < 0
      ? ramp(distance, isPhone ? -1.6 : -2.3, isPhone ? -0.7 : -0.9)
      : ramp(distance, 0.38, 0.1);

  const x = side * (isPhone ? width * 0.05 : Math.min(width * 0.235, 400));
  const y = ((index % 3) - 1) * height * 0.035;
  const z = distance * DEPTH_GAP;

  const maxTilt = isPhone ? 5 : 13;
  const turn = -side * maxTilt * clamp(0.3 + Math.abs(distance));
  const roll = side * maxTilt * 0.25 * clamp(distance, -1, 1);

  return {
    opacity,
    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg)`,
  };
};
