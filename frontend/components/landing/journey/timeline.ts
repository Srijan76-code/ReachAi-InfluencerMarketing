// The one clock of the journey (owner, Dec 4: no stay anywhere, it must feel like one smooth scroll).
// Scroll maps to a clock measured in steps; one step is always the same amount of scrolling. The LINE NEVER STOPS: it
// is drawn at a constant speed from the start to the end, so at any scroll position something is moving. Per step k
// (the line goes from dot k to dot k+1), in this order and with nothing fading:
//   1. the card plays while the line draws down the drop and round the corner (CARD share of the step),
//   2. the camera slides to the next step during the end of the step (the line is still drawing along the tread, so
//      the camera eases in and out while the line keeps moving: nothing ever rests),
//   3. the camera arrives exactly as the line reaches the next dot, and the next card starts to play there.
// The route starts at the first step (Find) already in place: the title is its own section before it (JourneyTitle.tsx), so the stage pins
// with Find on screen and rises in from below like any page. There is no closing screen (owner, Dec 8): on the last step the camera
// holds on Track while the line runs on along its last tread, and the black section after it (agents/AgentsStory.tsx) rises in.
// Everything on screen is a pure function of the scroll progress p, so a resize or a late font can never leave
// anything half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the step number of each card: its dot is the top of drop u
const CARD = 0.6; // share of a step the card plays over (it finishes as the line comes round the corner)
export const T_END = 4; // clock length of the whole route (four steps); it starts at step 1

export type Clock = {
  u: number; // how far the line is drawn, in steps (0 = start, k = at the dot of step k, 5 = the end)
  cs: number; // where the camera is, in steps (1..4)
  m: number[]; // each card's play progress, 0..1 (BEAT_U order)
};

const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

/** the state of the whole route at scroll progress p (0..1) */
export function clockOfP(p: number): Clock {
  const t = 1 + clamp(p) * T_END; // steps since the line started (the route begins on step 1)
  const u = clamp(t, 0, 5); // constant speed: the line never waits
  const k = clamp(Math.floor(t), 0, 4); // the step the line is on
  // the camera slides over the last stretch of each step, except the last: it holds on Track while the line runs on
  const cs = k >= 4 ? 4 : k + smooth((t - k - CARD) / (1 - CARD));
  const m = BEAT_U.map((k) => clamp((t - k) / CARD));
  return { u, cs, m };
}
