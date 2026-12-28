"use client";

/**
 * A script that runs while the page is still loading, before anything is shown.
 * The browser must not see it as a script later on, or React warns about it.
 */
export function InlineScript({ code }: { code: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
