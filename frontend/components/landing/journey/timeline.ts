// The one clock of the journey (owner, Dec 4: "hold, draw, then slide"). Scroll maps to a clock measured in steps; one step is
// always the same amount of scrolling. Inside one step three things happen one after the other, and nothing fades:
//   1. PLAY  the camera and the line rest on the step's dot (the top of its drop) while its card plays,
//   2. INK   the line draws down the drop, round the corner and along the tread to the next dot, everything else holds still,
//   3. PAN   the camera slides to the next step; the cards and copy move with the world, nothing dissolves.
// The title is step 0 (no card: INK then PAN), the closing line follows the last PAN. Everything on screen is a pure function
// of the scroll progress p, so a resize or a late font can never leave anything half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the step number of each card: its dot is the top of drop u
export const PLAY = 0.4; // share of one step: the card plays while the line waits on its dot
export const INK = 0.33; // the line draws to the next dot
export const PAN = 0.27; // the camera slides to the next step
const LEAD = 0.15; // a short still lead-in so the title can be read before the line moves
const CLOSE = 0.7; // the closing line: it appears, then rests
export const T_END = LEAD + INK + PAN + 4 + CLOSE; // clock length of the whole route (title slot, four steps, closing)

export type Clock = {
  u: number; // how far the line is drawn, in steps (0 = start, k = at the dot of step k, 5 = the end)
  cs: number; // where the camera is, in steps (0..5)
  m: number[]; // each card's play progress, 0..1 (BEAT_U order)
  cl: number; // the closing line, 0..1
};

const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

/** the state of the whole route at scroll progress p (0..1) */
export function clockOfP(p: number): Clock {
  const s = clamp(p) * T_END;
  // the title slot: the line draws from the start to the first dot, then the camera slides to the first step
  let u = clamp((s - LEAD) / INK);
  let cs = smooth((s - LEAD - INK) / PAN);
  const m: number[] = [];
  const base = LEAD + INK + PAN; // the clock when step 1 starts to play
  for (let k = 1; k <= 4; k++) {
    const b = base + (k - 1);
    m.push(clamp((s - b) / PLAY));
    if (s >= b + PLAY) u = k + clamp((s - b - PLAY) / INK);
    if (s >= b + PLAY + INK) cs = k + smooth((s - b - PLAY - INK) / PAN);
  }
  return { u, cs, m, cl: clamp((s - base - 4) / (CLOSE * 0.7)) };
}
