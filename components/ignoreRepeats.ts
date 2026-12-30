import type { KeyboardEvent } from "react";

/** Holding Enter would otherwise press a button over and over. */
export const ignoreRepeats = (event: KeyboardEvent) => {
  if (event.repeat && event.key === "Enter") event.preventDefault();
};
