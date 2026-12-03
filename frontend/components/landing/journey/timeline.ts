// The one clock of the journey. The road is measured in "road units" u: u = 0 is the start under the title,
// u = 1..4 are the four bends (the beats), u = 5 is the closing line. Scroll progress p maps to u through F(u),
// which spends extra scroll around each bend (the card plays there) but never stops: the road keeps drawing.
// Everything on screen is a pure function of p, so a resize or a late font can never leave anything half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the road unit of each bend
export const WIN = 0.36; // the card's animation runs while the road is within +-WIN of its bend
export const FADE = 0.14; // the card slides in just before the window and out just after it
const LEAD = 0.18; // a short still lead-in so the title can be read before the road moves
export const U_END = 5.3;

const DWELL = 1.4; // extra scroll around each bend, in road units
const DWELL_W = 0.45;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** scroll "distance" at road unit u (monotone; the slope is 1 far from a bend and about 3.5 at a bend) */
export const F = (u: number) => LEAD + u + BEAT_U.reduce((s, d) => s + DWELL * smooth(d - DWELL_W, d + DWELL_W, u), 0);
export const F_END = F(U_END);

const N = 3000;
const TABLE = (() => {
  const t = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) t[i] = F((i / N) * U_END);
  return t;
})();

/** road unit reached at scroll progress p (0..1) */
export function uOfP(p: number): number {
  const f = clamp(p) * F_END;
  if (f <= TABLE[0]) return 0;
  let lo = 0, hi = N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (TABLE[mid] <= f) lo = mid; else hi = mid;
  }
  const a = TABLE[lo], b = TABLE[hi];
  return ((lo + (b > a ? (f - a) / (b - a) : 0)) / N) * U_END;
}

/** 0..1 progress of the card of bend `u` (the animation window), linear in scroll */
export function mOfP(p: number, u: number): number {
  const f = clamp(p) * F_END;
  const a = F(u - WIN), b = F(u + WIN);
  return clamp((f - a) / (b - a));
}
