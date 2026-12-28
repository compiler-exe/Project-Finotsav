/** Whether the opening animation hides the city, which then need not move. */
let isCovered = false;
const listeners = new Set<() => void>();

export const isCityCovered = () => isCovered;

export const setCityCovered = (value: boolean) => {
  isCovered = value;
  if (!value) listeners.forEach((listener) => listener());
};

/** Calls back when the city comes into view. Returns the way to stop. */
export const onCityUncovered = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
