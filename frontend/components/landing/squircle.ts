// Apple-style ("continuous") corners for the landing page.
//
// A CSS border-radius joins a circular arc to a straight edge with a sudden jump in curvature. Apple's corners (iOS, macOS)
// ease the curvature in over a longer stretch, which is why they look softer. Figma's "corner smoothing" reproduces them;
// iOS and Figma use 60%. The maths below is the same as the figma-squircle package (MIT), reduced to one corner so the
// timeline's SVG path can use it. Cards and buttons get the same shape from CSS `corner-shape` (see squircle.css) and, in
// browsers without it, from SquircleFallback.tsx.
export const SMOOTHING = 0.6;
/** CSS corner-shape exponent (2^1.8 = 3.5) that matches the 60% curve closest; the radius is the corner's footprint on each edge */
export const CORNER_SHAPE = "superellipse(1.8)";

const rad = (deg: number) => (deg * Math.PI) / 180;

/** One smoothed corner of nominal radius R: `p` is how far it reaches along each edge (1.6 R at 60%). */
export function cornerGeom(R: number, s = SMOOTHING) {
  const p = (1 + s) * R;
  const arc = 90 * (1 - s); // the circular part in the middle of the corner, in degrees
  const L = Math.sin(rad(arc / 2)) * R * Math.SQRT2; // its chord along each axis
  const alpha = (90 - arc) / 2;
  const p34 = R * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p34 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = (p - L - c - d) / 3;
  const a = 2 * b;
  const sag = R * (1 - Math.cos(rad(arc / 2))); // how far the middle of the arc bulges from its chord
  return { p, a, b, c, d, L, sag, R };
}

const n = (v: number) => v.toFixed(2);

/** Relative SVG commands for a corner that heads east and turns south (clockwise), scaled by k. Ends p east and p south of its start. */
export function cornerCW(g: ReturnType<typeof cornerGeom>, k = 1) {
  const { a, b, c, d, L, R } = g;
  return `c${n(a * k)} 0 ${n((a + b) * k)} 0 ${n((a + b + c) * k)} ${n(d * k)} a${n(R * k)} ${n(R * k)} 0 0 1 ${n(L * k)} ${n(L * k)} c${n(d * k)} ${n(c * k)} ${n(d * k)} ${n((b + c) * k)} ${n(d * k)} ${n((a + b + c) * k)}`;
}

/** The same corner for a line that heads south and turns east (counter-clockwise). */
export function cornerCCW(g: ReturnType<typeof cornerGeom>, k = 1) {
  const { a, b, c, d, L, R } = g;
  return `c0 ${n(a * k)} 0 ${n((a + b) * k)} ${n(d * k)} ${n((a + b + c) * k)} a${n(R * k)} ${n(R * k)} 0 0 0 ${n(L * k)} ${n(L * k)} c${n(c * k)} ${n(d * k)} ${n((b + c) * k)} ${n(d * k)} ${n((a + b + c) * k)} ${n(d * k)}`;
}

/** The middle of a clockwise corner that starts at (0, 0) heading east: where a node dot sits. */
export function cornerMid(g: ReturnType<typeof cornerGeom>): [number, number] {
  const { a, b, c, d, L, sag } = g;
  return [a + b + c + L / 2 + sag / Math.SQRT2, d + L / 2 - sag / Math.SQRT2];
}
