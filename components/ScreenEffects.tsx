/** Scanlines and stray coloured blocks, like a failing screen. Decoration. */
export function ScreenEffects() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="scanlines absolute inset-0" />
      <div className="artifacts absolute inset-0 motion-reduce:hidden" />
    </div>
  );
}
