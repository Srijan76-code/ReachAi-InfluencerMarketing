// The one clock of the journey (owner, Dec 4: no stay anywhere, it must feel like one smooth scroll).
// Scroll maps to a clock measured in steps; one step is always the same amount of scrolling. The LINE NEVER STOPS: it
// is drawn at a constant speed from the start to the end, so at any scroll position something is moving. Per step k
// (the line goes from dot k to dot k+1), in this order and with nothing fading:
//   1. the card plays while the line draws down the drop and round the corner (CARD share of the step),
//   2. the camera slides to the next step during the end of the step (the line is still drawing along the tread, so
//      the camera eases in and out while the line keeps moving: nothing ever rests),
//   3. the camera arrives exactly as the line reaches the next dot, and the next card starts to play there.
// The title is step 0 (no card; the camera slides to the first step), the closing line follows the last slide.
// Everything on screen is a pure function of the scroll progress p, so a resize or a late font can never leave
// anything half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the step number of each card: its dot is the top of drop u
const CARD = 0.6; // share of a step the card plays over (it finishes as the line comes round the corner)
const LEAD = -0.5; // the clock starts 0.5 in: the stage pins as the opening circle fills the screen, and the camera leaves the title after a short beat (0.1 step) so it can be read
const CLOSE = 0.7; // the closing line: it appears, then rests
export const T_END = LEAD + 5 + CLOSE; // clock length of the whole route (title step, four steps, closing)

export type Clock = {
  u: number; // how far the line is drawn, in steps (0 = start, k = at the dot of step k, 5 = the end)
  cs: number; // where the camera is, in steps (0..5)
  m: number[]; // each card's play progress, 0..1 (BEAT_U order)
  cl: number; // the closing line, 0..1
};

const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

/** the state of the whole route at scroll progress p (0..1) */
/** how far the giant title has drifted (0 to 1) once the stage is pinned: it starts at the half the disc left it at (problem/StatementWheel.tsx
 *  drives the first half) and ends as the camera has fully left the title step (t = 1) */
export const titleDriftOfP = (p: number) => 0.5 + 0.5 * clamp((clamp(p) * T_END) / (1 + LEAD));

export function clockOfP(p: number): Clock {
  const t = clamp(p) * T_END - LEAD; // steps since the line started
  const u = clamp(t, 0, 5); // constant speed: the line never waits
  const k = clamp(Math.floor(t), 0, 4); // the step the line is on
  const cs = t >= 5 ? 5 : k + smooth((t - k - CARD) / (1 - CARD)); // the camera slides over the last stretch of each step
  const m = BEAT_U.map((k) => clamp((t - k) / CARD));
  return { u, cs, m, cl: clamp((t - 5) / (CLOSE * 0.7)) };
}
