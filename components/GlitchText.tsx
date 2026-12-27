/**
 * Text that now and then splits into coloured slices. The slices are drawn in
 * CSS from `data-text`, so screen readers and copying only see it once.
 */
export function GlitchText({ children }: { children: string }) {
  return (
    <span data-text={children} className="glitch">
      {children}
    </span>
  );
}
