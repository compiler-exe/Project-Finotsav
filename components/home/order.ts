import type { CSSProperties } from "react";

/** Sets an element's turn, so items in a group animate one after another. */
export const inOrder = (order: number) => ({ "--order": order }) as CSSProperties;
