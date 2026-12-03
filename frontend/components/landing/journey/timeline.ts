// The one clock of the journey (owner, Dec 4: the line never waits; the card plays while it draws; then the camera slides).
// Scroll maps to a clock measured in steps; one step is always the same amount of scrolling. Inside one step two things
// happen one after the other, and nothing fades:
//   1. DRAW  the line starts at the step's dot (the top of its drop) and draws without a pause down the drop, round the
//            corner and along the tread to the next dot. The camera holds still, and the card plays over exactly this
//            stretch: its play progress and the line's progress are the same 0..1, so they start and finish together.
//   2. PAN   the camera slides to the next step; the cards and copy move with the world, nothing dissolves.
// The title is step 0 (the line draws to the first dot, then PAN, no card); the closing line follows the last PAN.
// Everything on screen is a pure function of the scroll progress p, so a resize or a late font can never leave anything
// half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the step number of each card: its dot is the top of drop u
const DRAW = 0.7; // share of one step: the line draws to the next dot while the card plays
const PAN = 0.3; // share of one step: the camera slides to the next step
const LEAD = 0.15; // a short still lead-in so the title can be read before the line moves
const TITLE_DRAW = 0.33; // the title slot: the line draws from the start to the first dot
const TITLE_PAN = 0.27; // ...then the camera slides to the first step
const CLOSE = 0.7; // the closing line: it appears, then rests
export const T_END = LEAD + TITLE_DRAW + TITLE_PAN + 4 + CLOSE; // clock length of the whole route (title slot, four steps, closing)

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
  let u = clamp((s - LEAD) / TITLE_DRAW);
  let cs = smooth((s - LEAD - TITLE_DRAW) / TITLE_PAN);
  const m: number[] = [];
  const base = LEAD + TITLE_DRAW + TITLE_PAN; // the clock when step 1 starts to play
  for (let k = 1; k <= 4; k++) {
    const b = base + (k - 1);
    // the card and the line share one progress, so the line reaches the next dot as the card finishes
    const d = clamp((s - b) / DRAW);
    m.push(d);
    if (s >= b) u = k + d;
    if (s >= b + DRAW) cs = k + smooth((s - b - DRAW) / PAN);
  }
  return { u, cs, m, cl: clamp((s - base - 4) / (CLOSE * 0.7)) };
}
