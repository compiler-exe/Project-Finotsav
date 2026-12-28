import { useSyncExternalStore } from "react";

/** Kept for this browser tab only, as the privacy policy describes. */
export const STORAGE_KEY = "motion";
export const PAUSED = "paused";

const listeners = new Set<() => void>();
let isPaused: boolean | undefined;

/** Browsers can refuse storage. The button then works until the page reloads. */
const readChoice = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === PAUSED;
  } catch {
    return false;
  }
};

/** Whether the visitor has paused the animations that never end. */
export const isMotionPaused = () => (isPaused ??= readChoice());

export const setMotionPaused = (value: boolean) => {
  isPaused = value;
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, PAUSED);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
  listeners.forEach((listener) => listener());
};

/** Calls back when the visitor pauses or plays. Returns the way to stop. */
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useMotionPaused = () =>
  useSyncExternalStore(subscribe, isMotionPaused, () => false);
