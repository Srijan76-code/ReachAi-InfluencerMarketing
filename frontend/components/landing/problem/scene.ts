// The problem and fix scene is one continuous function of `prog`: how far through the pairs the visitor has scrolled
// (0 = the first problem, 5 = past the last fix). Pair j owns the stretch prog ∈ [j, j+1], and within it, f = prog - j:
//   f 0 → 0.28     the problem shows and rests (it arrives from the previous fix while f is still below 0)
//   f 0.28 → 0.50  the words change from the problem's to the fix's and the dots settle into the dial
//   f 0.50 → 0.86  the fix plays out, step by step: the picture's clock `P` and the dial's turn `q` are the same 0 → 1
//   f 0.86 → 1     the fix leaves and the next problem arrives (never two pictures at once)
// `P` (= `q`) starts exactly when the dial starts to light and ends exactly when the last tick does, so everything the
// fix shows (a new row, a line drawn, a number counting) begins and finishes in time with the dial.
// No snapping and nothing waits for the visitor; the dots, the micro animations and the wheel's steady turn keep moving
// through every rest, so scrolling never feels stuck.
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export type PairState = {
  f: number;
  problem: number;   // opacity of the problem text, 0..1
  fix: number;       // opacity of the fix text
  vis: number;       // opacity of the picture
  p: number;         // how far the words and dots have turned from problem (0) into fix (1)
  q: number;         // how far through the fix we are: the dial's turn, 0 → 1
  P: number;         // the picture's own clock: the same as q
  name: number;      // -1 gone above, 0 in place, 1 waiting below: the roll of the pair's name and counter
  beatP: number;     // the same roll, for the small "Problem" label
  beatF: number;     // and for "The fix"
};

const FIX_FROM = 0.5, FIX_TO = 0.86;

export function pairState(j: number, prog: number, n: number): PairState {
  let f = prog - j;
  if (j === 0) f = Math.max(f, 0.1);                      // the first problem is already there on arrival
  const out = j === n - 1 ? Math.min(f, 0.84) : f;        // the last fix stays up to the end
  const p = smooth(0.28, 0.5, f);
  const q = clamp01((f - FIX_FROM) / (FIX_TO - FIX_FROM));
  return {
    f,
    problem: smooth(0.0, 0.1, f) * (1 - smooth(0.26, 0.38, f)),
    fix: smooth(0.4, 0.5, f) * (1 - smooth(0.86, 0.94, out)),
    vis: smooth(0.0, 0.1, f) * (1 - smooth(0.86, 0.94, out)),
    p, q, P: q,
    name: f < 0.04 ? 1 - smooth(-0.1, 0.04, f) : -smooth(0.9, 1.0, out),
    beatP: f < 0.04 ? 1 - smooth(-0.1, 0.04, f) : -smooth(0.28, 0.4, f),
    beatF: f < 0.5 ? 1 - smooth(0.4, 0.5, f) : -smooth(0.9, 1.0, out),
  };
}

// 0 = the dots are restless (a problem), 1 = they have settled into the dial (a fix)
export function ringMood(prog: number, n: number) {
  const j = Math.min(n - 1, Math.max(0, Math.floor(prog)));
  let f = prog - j;
  if (j === n - 1) f = Math.min(f, 0.7);
  if (prog < 0) f = 0;
  if (f < 0.28) return 0;
  if (f < 0.5) return smooth(0.28, 0.5, f);
  if (f < FIX_TO) return 1;
  return 1 - smooth(FIX_TO, 0.96, f);
}

// Which number the arc has at its pointer: one steady turn, one number per pair, with number j on the pointer in the
// middle of its pair. Every pair, the first included, starts the same way (half a step before the pointer), so nothing
// starts "lower" than the rest. Linear on purpose: the owner liked the wheel turning with the scroll, not in steps.
export function arcAt(prog: number, n: number) {
  return Math.min(n - 0.5, Math.max(-0.5, prog - 0.5));
}

// How far through the fix we are, 0 → 1: the dial lights up one tick after another over exactly this stretch
export function fixProgress(prog: number, n: number) {
  const j = Math.min(n - 1, Math.max(0, Math.floor(prog)));
  const f = prog < 0 ? 0 : prog - j;
  return clamp01((f - FIX_FROM) / (FIX_TO - FIX_FROM));
}
