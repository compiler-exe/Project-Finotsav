/**
 * Says that a tap ends the animation, once it has played for a moment. It sits
 * at the bottom right of the first screenful of its `relative` or `fixed` parent,
 * the corner that the charts and dates leave free.
 */
export function SkipHint() {
  return (
    <p
      aria-hidden
      className="skip-hint pointer-events-none absolute inset-x-0 top-[calc(100svh-3rem)] z-20 pr-(--page-gutter) text-right text-[16px] font-bold text-glow-ink md:text-[18px]"
    >
      <span className="pointer-coarse:hidden">Click to skip</span>
      <span className="hidden pointer-coarse:inline">Tap to skip</span>
    </p>
  );
}
