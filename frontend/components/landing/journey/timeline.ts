// The one clock of the journey (owner, Dec 4: no hard stay, one smooth scroll, but let each card rest a little at its end).
// Scroll maps to a clock measured in steps; one step is always the same amount of scrolling. The LINE NEVER STOPS: its
// speed changes smoothly, but it is never zero, so at any scroll position something is moving. Per step k (the line
// goes from dot k to dot k+1), with x = how far through the step we are (0..1) and nothing fading:
//   x 0.00 to 0.50  the card plays while the line draws down the drop and round the corner at full speed,
//   x 0.50 to 0.70  DWELL: the card is complete and rests; the line only crawls (about 12% speed, never zero), the camera holds,
//   x 0.70 to 1.00  the camera eases to the next step while the line speeds up again along the tread; it arrives as the line
//                   reaches the next dot, where the next card starts.
// The title is step 0 (no card; it shares the same pacing, so it also rests a moment before the camera leaves it); the
// closing line follows the last slide. Everything on screen is a pure function of the scroll progress p, so a resize or a
// late font can never leave anything half-moved.
import { clamp } from "./anim";

export const BEAT_U = [1, 2, 3, 4] as const; // the step number of each card: its dot is the top of drop u
const CARD = 0.5; // share of a step the card plays over (it is complete when the dwell begins)
const PAN_AT = 0.7; // where in a step the camera starts to slide (it ends with the step)
const CRAWL = 0.12; // the line's speed during the dwell, as a share of its full speed: slow, never zero
const LEAD = 0.15; // a short still lead-in so the title can be read before the line moves
const CLOSE = 0.7; // the closing line: it appears, then rests
export const T_END = LEAD + 5 + CLOSE; // clock length of the whole route (title step, four steps, closing)

export type Clock = {
  u: number; // how far the line is drawn, in steps (0 = start, k = at the dot of step k, 5 = the end)
  cs: number; // where the camera is, in steps (0..5)
  m: number[]; // each card's play progress, 0..1 (BEAT_U order)
  cl: number; // the closing line, 0..1
};

const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

// the line's speed inside a step: full, easing down to CRAWL for the dwell, easing back up for the slide
const speed = (x: number) => 1 - (1 - CRAWL) * (smooth((x - 0.4) / 0.12) - smooth((x - 0.62) / 0.12));

// how far the line has gone inside a step (0..1) at x: the integral of speed, tabulated once and scaled so it ends at 1
const N = 512;
const DRAWN = (() => {
  const a = [0];
  for (let i = 1; i <= N; i++) a.push(a[i - 1] + speed((i - 0.5) / N));
  return a.map((q) => q / a[N]);
})();
const drawn = (x: number) => {
  const f = clamp(x) * N;
  const i = Math.min(N - 1, Math.floor(f));
  return DRAWN[i] + (DRAWN[i + 1] - DRAWN[i]) * (f - i);
};

/** the state of the whole route at scroll progress p (0..1) */
export function clockOfP(p: number): Clock {
  const t = clamp(p) * T_END - LEAD; // steps since the line started
  const k = clamp(Math.floor(t), 0, 4); // the step the line is on
  const x = t - k; // how far through that step
  const u = t >= 5 ? 5 : t <= 0 ? 0 : k + drawn(x); // the line never waits
  const cs = t >= 5 ? 5 : k + smooth((x - PAN_AT) / (1 - PAN_AT)); // the camera slides over the end of each step
  const m = BEAT_U.map((b) => clamp((t - b) / CARD));
  return { u, cs, m, cl: clamp((t - 5) / (CLOSE * 0.7)) };
}
