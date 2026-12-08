// Easings for the "use it from your AI" section. Kept apart so the cards (Moments.tsx) and the stage (AgentsStory.tsx) share them.
import { clamp } from "../journey/anim";

export const sm = (t: number) => t * t * (3 - 2 * t);
/** an ease-out for things arriving (expo-like) */
export const out = (t: number) => 1 - Math.pow(1 - clamp(t), 4);

/** Osmo's easing, CustomEase "M0,0 C0.625,0.05 0,1 1,1" = cubic-bezier(.625, .05, 0, 1) */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const X = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const Y = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return Y(t);
  };
}
export const osmo = bezier(0.625, 0.05, 0, 1);
