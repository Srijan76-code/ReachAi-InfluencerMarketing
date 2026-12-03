// The one clock of the journey. The route is measured in "road units" u: u = 0 is the start under the title,
// u = 1..4 are the four steps (the beats), u = 5 is the closing line. Scroll maps to u at ONE constant speed (owner,
// Dec 3: the scroll speed and delay must feel the same all the way through), so every step takes the same amount of
// scrolling, and the camera and the ink move at the same pace between every pair of steps.
// Everything on screen is a pure function of p, so a resize or a late font can never leave anything half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the road unit of each step
export const WIN = 0.36; // the card's animation runs while the route is within +-WIN of its step
export const FADE = 0.14; // the card fades in just before the window and out just after it
const LEAD = 0.18; // a short still lead-in so the title can be read before the route moves
export const U_END = 5.3;

/** scroll "distance" at road unit u: a straight line, slope 1 everywhere */
export const F = (u: number) => LEAD + u;
export const F_END = F(U_END);

/** road unit reached at scroll progress p (0..1) */
export function uOfP(p: number): number {
  return clamp(clamp(p) * F_END - LEAD, 0, U_END);
}

/** 0..1 progress of the card of step `u` (the animation window), linear in scroll */
export function mOfP(p: number, u: number): number {
  const f = clamp(p) * F_END;
  const a = F(u - WIN), b = F(u + WIN);
  return clamp((f - a) / (b - a));
}
