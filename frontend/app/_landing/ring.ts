/* The hero's 3D ring: thin, translucent, curved panels on an open arc around the portrait, in real 3D
   (three.js). The ring turns slowly all the way round and can be spun by dragging. She sits on one opaque
   picture at the centre (so her hair keeps its soft edges); cards in front of her refract her, and cards
   fade out as they swing round toward the back, then fade in again as they come round the other side. */

import type * as THREE_NS from "three";
import { CARDS } from "./content";

export const DW = 1132;   // design canvas
export const DH = 762;

export type Rect = { x: number; y: number; w: number; h: number };
export type RingCfg = { rect: Rect; u: number; wide: boolean; bg: string; dark: boolean; font: string; mono: string; tw: number; sx: number;
  ring: boolean;                // false: the second version (owner, Dec 21), her portrait with no ring of glass cards
};
export type RingController = {
  configure(cfg: RingCfg): void;
  dispose(): void;
  grab(): void;                 // the cursor has taken hold of the ring
  pointer(nx: number, ny: number): void;   // cursor position, -1..1 across the hero: a few px of parallax
  drag(dx: number): void;       // moved by dx design px
  drop(v: number): void;        // let go at v design px per ms (it keeps spinning, then eases back)
};

/* ring geometry (design px) */
const CX = 566, CY = 554, R = 340, D = 1250;   // ring centre: raised so the scene sits just below the middle of the screen
const PORTRAIT = { w: 540, top: 306, rot: 0, dx: -57 };     // owner's new cut-out (1024×1536, head already tilted back); eyes sit in the ring's opening
const PITCH = -0.1, ROLL = 0;         // seen slightly from below, so the band reads as an arc (owner-approved look)
const SIZE = 0.9;                     // portrait + cards together, scaled about the ring centre: same layout, more room around it

type Panel = { a: number; y: number; w: number; h: number; tilt: number; card: number };

/* Seven cards in two zigzag rows, as agreed with the owner:
   - Row 1 (top): Discover high, Reach low, [opening over her eyes and nose], Track high, Pay low.
     Track matches Discover's height and Pay matches Reach's.
   - Row 2 (bottom) starts half a card in, each card under a join of row 1: Price high (under
     Discover/Reach), Negotiate low (under Reach and the opening), Forecast high (under Track/Pay).
   - Same size and same gap for every card. The 3D ring bends it all into the reference's curve. */
const CARD = { w: 150, h: 72 };
const GAP = 3;                                     // degrees between neighbours in a row (~18px)
const FACE = 16;                                   // degrees left open over her eyes and nose in row 1
const ZIG = 16;                                    // how much lower the "low" cards sit (design px)
const ROWS = [-74, 18];                             // row 1 and row 2 "high" heights (design px from the ring centre)
const CW = (CARD.w / R) * (180 / Math.PI);         // one card's width in degrees
const P = CW + GAP;                                // centre-to-centre spacing of neighbours
// [angle, row, low?] in reading order: Discover, Price, Reach, Negotiate, Track, Forecast, Pay
function layout(face: number): Panel[] {
  const IN = face / 2 + CW / 2;                    // Reach and Track: first card either side of the opening
  const L: [number, 0 | 1, 0 | 1][] = [
    [-IN - P, 0, 0],          // Discover   row 1, high
    [-IN - P / 2, 1, 0],      // Price      row 2, high, under Discover/Reach
    [-IN, 0, 1],              // Reach      row 1, low
    [-IN + P / 2, 1, 1],      // Negotiate  row 2, low, under Reach and the opening
    [IN, 0, 0],               // Track      row 1, high (Discover's height)
    [IN + P / 2, 1, 0],       // Forecast   row 2, high (Price's height), under Track/Pay
    [IN + P, 0, 1],           // Pay        row 1, low (Reach's height)
  ];
  return L.map(([a, row, low], i) => ({ a, y: ROWS[row] + low * ZIG, w: CARD.w, h: CARD.h, tilt: 0, card: i }));
}
// Three sets of the same seven, so the front of the ring is never empty while it turns. The set facing
// you on load keeps the opening over her face (owner-approved); the other two close it to a normal gap,
// which leaves room for a clear, equal gap where one set ends and the next begins (no overlap).
const SPAN = (face: number) => face + 4 * CW + 2 * GAP;   // Discover's left edge to Pay's right edge, degrees
const SETS = [FACE, GAP, GAP];
const END_GAP = (360 - SETS.reduce((s, f) => s + SPAN(f), 0)) / SETS.length;
const PANELS: Panel[] = (() => {
  const out: Panel[] = [];
  let edge = -SPAN(SETS[0]) / 2;                               // left edge of the front set
  for (const face of SETS) {
    const mid = edge + SPAN(face) / 2;
    out.push(...layout(face).map((p) => ({ ...p, a: p.a + mid })));
    edge += SPAN(face) + END_GAP;
  }
  return out;
})();

const TINT = ["#8ec5ff", "#c9f26b", "#b9a4ff", "#ffb27d", "#43d6a0", "#f6a6c8", "#ffd76a"];

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const expo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function chipGlyph(ctx: CanvasRenderingContext2D, k: number, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (k === 0) { // search
    ctx.arc(-1.5, -1.5, 5, 0, Math.PI * 2); ctx.moveTo(2.2, 2.2); ctx.lineTo(6.5, 6.5);
  } else if (k === 1) { // tag
    ctx.moveTo(-6.5, -0.5); ctx.lineTo(0.5, -7); ctx.lineTo(6.5, -7); ctx.lineTo(6.5, -1); ctx.lineTo(-0.5, 6.5); ctx.closePath(); ctx.moveTo(3.2, -3.8); ctx.arc(3.2, -3.8, 0.4, 0, 6.3);
  } else if (k === 2) { // send
    ctx.moveTo(-6.5, 1); ctx.lineTo(6.8, -6.2); ctx.lineTo(1.4, 6.6); ctx.lineTo(-0.6, 1.8); ctx.closePath(); ctx.moveTo(-0.6, 1.8); ctx.lineTo(6.8, -6.2);
  } else if (k === 3) { // back and forth
    ctx.moveTo(-6, -2.5); ctx.lineTo(6, -2.5); ctx.moveTo(3, -5.5); ctx.lineTo(6, -2.5); ctx.lineTo(3, 0.5);
    ctx.moveTo(6, 3); ctx.lineTo(-6, 3); ctx.moveTo(-3, 0); ctx.lineTo(-6, 3); ctx.lineTo(-3, 6);
  } else if (k === 4) { // chart
    ctx.moveTo(-6.5, 5); ctx.lineTo(-2, 0); ctx.lineTo(1.5, 3); ctx.lineTo(6.5, -4);
  } else if (k === 5) { // trend up
    ctx.moveTo(-6.5, 5.5); ctx.lineTo(6.5, -5.5); ctx.moveTo(1, -5.5); ctx.lineTo(6.5, -5.5); ctx.lineTo(6.5, 0);
  } else { // check
    ctx.moveTo(-5.5, 0.5); ctx.lineTo(-1.5, 4.5); ctx.lineTo(6, -4.5);
  }
  ctx.stroke();
  ctx.restore();
}

/* greedy word wrap for the card subline (at most two lines) */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  // one line if it fits; otherwise two lines split where they are most even (no lone word on line two)
  if (ctx.measureText(text).width <= maxW) return [text];
  const words = text.split(" ");
  let best: string[] = [text], score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
    const s = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
    if (s < score) { score = s; best = [a, b]; }
  }
  return best;
}

function faceCanvas(p: Panel, w: number, h: number, dark: boolean, font: string, mono: string, tw = 400) {
  const S = 4;
  const cv = document.createElement("canvas");
  cv.width = Math.round(w * S);
  cv.height = Math.round(h * S);
  const ctx = cv.getContext("2d")!;
  ctx.scale(S, S);
  const r = Math.min(22, h * 0.26);

  // clear glass: only a light white veil (stronger at the top left) over the blurred picture behind
  const g = ctx.createLinearGradient(0, 0, w * 0.8, h);
  g.addColorStop(0, dark ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.72)");
  g.addColorStop(0.6, dark ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.58)");
  g.addColorStop(1, dark ? "rgba(255,255,255,.07)" : "rgba(255,255,255,.5)");
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();

  // Chip on the left; title in the primary face, subline in the secondary (mono) face. A mono line is too
  // wide for the card, so the subline wraps onto two lines and the whole block is centred on the chip.
  const k = p.card;
  const chip = w * 0.135;
  const x0 = w * 0.085;
  const tx = x0 + chip + w * 0.06;
  const maxW = w - tx - w * 0.055;
  // type: a slightly larger, tighter title; a smaller, tighter, softer mono subline with more air between lines
  const tSize = w * 0.1, sSize = w * 0.054, lead = sSize * 1.45;
  const track = (c: CanvasRenderingContext2D, em: number, size: number) => { (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(em * size).toFixed(2)}px`; };
  ctx.font = `400 ${sSize.toFixed(1)}px ${mono}`;
  track(ctx, -0.03, sSize);
  const lines = wrap(ctx, CARDS[k].sub, maxW);
  const capT = tSize * 0.72, gap = sSize * 0.55;
  const blockH = capT + gap + sSize * 0.78 + lead * (lines.length - 1);
  const top = h / 2 - blockH / 2;
  const y0 = h / 2 - chip / 2;
  ctx.beginPath(); ctx.roundRect(x0, y0, chip, chip, chip * 0.3);
  ctx.fillStyle = TINT[k];
  ctx.fill();
  chipGlyph(ctx, k, x0 + chip / 2, y0 + chip / 2, chip / 30);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = dark ? "#d6d3ca" : "#141413";
  ctx.font = `${tw} ${tSize.toFixed(1)}px ${font}`;
  track(ctx, -0.015, tSize);
  ctx.fillText(CARDS[k].title, tx, top + capT, maxW);
  ctx.fillStyle = dark ? "#a8a59d" : "#3d3c38";
  ctx.font = `400 ${sSize.toFixed(1)}px ${mono}`;
  track(ctx, -0.03, sSize);
  lines.forEach((ln, i) => ctx.fillText(ln, tx, top + capT + gap + sSize * 0.78 + i * lead, maxW));
  return cv;
}

function shadowCanvas(w: number, h: number, dark: boolean) {
  const pad = 30, S = 2;
  const cv = document.createElement("canvas");
  cv.width = Math.round((w + pad * 2) * S);
  cv.height = Math.round((h + pad * 2) * S);
  const ctx = cv.getContext("2d")!;
  ctx.scale(S, S);
  for (let i = 0; i < 12; i++) {
    const grow = (i / 12) * pad;
    ctx.globalAlpha = (dark ? 0.08 : 0.05) * (1 - i / 12) + 0.005;   // the glass casts a soft shadow onto her
    ctx.fillStyle = dark ? "#000" : "#20232e";
    ctx.beginPath();
    ctx.roundRect(pad - grow, pad - grow * 0.5 + 6, w + grow * 2, h + grow * 1.2, Math.min(24, h * 0.22) + grow);
    ctx.fill();
  }
  return cv;
}

/* Tonal blend + halftone (owner's pick): map her greys onto the page's own palette, so she reads as printed into
   the page rather than pasted on: warm near-black to warm paper-white in light, black to the soft off-white ink in
   dark. In the deepest shadows only (the sweater, the darkest hair) a fine print-style dot screen shows through.
   Alpha is untouched, so the cut-out edges stay soft. */
function grade(src: CanvasImageSource & { width: number; height: number }, dark: boolean): HTMLCanvasElement {
  const w = src.width, h = src.height;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0);
  try {
    const im = ctx.getImageData(0, 0, w, h), d = im.data;
    const lo = dark ? [0, 0, 0] : [26, 25, 23];          // shadow colour
    const hi = dark ? [220, 216, 205] : [250, 247, 240]; // highlight colour
    const P = 5, R2 = 2.6, LIFT = dark ? 16 : 20;         // dot cell (image px), dot radius², how much the gaps lighten
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] === 0) continue;
        const t = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const dx = (x % P) - (P - 1) / 2, dy = (y % P) - (P - 1) / 2;
        const shadow = Math.max(0, 1 - t / 0.28);         // 1 in the deepest shadows, 0 from mid-grey up
        const lift = dx * dx + dy * dy > R2 ? LIFT * shadow : 0;
        for (let ch = 0; ch < 3; ch++) d[i + ch] = lo[ch] + (hi[ch] - lo[ch]) * t + lift;
      }
    }
    ctx.putImageData(im, 0, 0);
  } catch { /* tainted canvas: keep the plain picture */ }
  return cv;
}

/* A light unsharp mask, run once on the portrait: crisper hair and lashes after the picture is scaled and turned.
   amount 0.45 on a 3x3 kernel; alpha is left alone so the cut-out edges stay soft. */
function sharpen(src: HTMLImageElement, amount = 0.45): HTMLCanvasElement | HTMLImageElement {
  try {
    const w = src.naturalWidth, h = src.naturalHeight;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(src, 0, 0);
    const im = ctx.getImageData(0, 0, w, h);
    const d = im.data, o = new Uint8ClampedArray(d);
    const k = amount, c0 = 1 + 4 * k;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        for (let ch = 0; ch < 3; ch++) {
          const v = c0 * o[i + ch] - k * (o[i + ch - 4] + o[i + ch + 4] + o[i + ch - w * 4] + o[i + ch + w * 4]);
          d[i + ch] = v;
        }
      }
    }
    ctx.putImageData(im, 0, 0);
    return cv;
  } catch {
    return src;                                             // e.g. a tainted canvas: just use the original
  }
}

export async function createRing(canvas: HTMLCanvasElement, initial: RingCfg, portraitUrl: string): Promise<RingController> {
  const THREE = (await import("three")) as typeof THREE_NS;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  // no reflection map: it made each card flash white as it turned to face you, and lit up a rim on its edges
  const camera = new THREE.PerspectiveCamera(40, 1, 50, 8000);
  const ring = new THREE.Group();
  scene.add(ring);

  let cfg = initial;
  let key = "";
  let disposed = false;
  let raf = 0;
  const t0 = performance.now();
  // 360° turn: slow and constant on its own, the cursor can grab and spin it
  // No automatic turning (owner's pick): the ring rests on its home frame, the opening over her eyes. People can
  // grab and spin it; let go and it glides, then a soft spring settles it back on the nearest home frame.
  // Reduce motion: no entrance spin either.
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOME = Math.PI * 2;                     // the front set is centred at every full turn
  const SPRING = 0.000018, DAMP = 2 * Math.sqrt(SPRING);   // per ms²: critically damped, no overshoot
  const PER_PX = 0.0042;                       // radians per design px of drag
  let theta = 0, vel = 0, dragging = false, lastT = 0;
  // depth (owner's pick): a few px of cursor parallax (she drifts against the cards) and a slow settle-in zoom
  const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  const planeBase = { x: 0, y: 0 };
  let plane: THREE_NS.Mesh | null = null;
  let planeTex: THREE_NS.CanvasTexture | null = null;
  let backdrop: HTMLCanvasElement | null = null;

  const panels: { g: THREE_NS.Group; curve: { value: number }; p: Panel; mats: THREE_NS.Material[] }[] = [];
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(o: T) => { owned.push(o); return o; };

  const raw = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = portraitUrl;
  });
  const img = sharpen(raw);
  const graded: Partial<Record<"light" | "dark", HTMLCanvasElement>> = {};
  const pictureFor = (dark: boolean) => (graded[dark ? "dark" : "light"] ??= grade(img as HTMLCanvasElement, dark));

  /* ---- the picture behind the panels ---- */
  // backdrop pixels per design px: match the screen (scale × device pixels) so she stays sharp, within GPU limits
  const kFor = (c: RingCfg) => Math.min(2.6, Math.max(1.5, Math.round(c.u * Math.min(2, window.devicePixelRatio || 1) * 4) / 4));
  let K = kFor(initial);
  const MX = 260, MY = 360, MB = 360;   // the picture reaches past the design canvas (sides, top, bottom) so any screen shape stays filled
  function paintBackdrop(lineProgress: number) {
    if (!backdrop) {
      backdrop = document.createElement("canvas");
      backdrop.width = Math.round((DW + MX * 2) * K);
      backdrop.height = Math.round((DH + MY + MB) * K);
    }
    const c = backdrop.getContext("2d")!;
    c.setTransform(K, 0, 0, K, MX * K, MY * K);
    c.fillStyle = cfg.bg;                                   // her on the page colour: one opaque picture, so her hair keeps its soft edges
    c.fillRect(-MX, -MY, DW + MX * 2, DH + MY + MB);
    if (!cfg.dark && cfg.wide) paintPaperLight(c);           // phones: the scene starts mid-screen, so no top light

    // her, tilted back around the neck so the face lifts toward the sky and the ring has room
    const pw = PORTRAIT.w, ph = (pw * raw.naturalHeight) / raw.naturalWidth;
    const px0 = CX + PORTRAIT.dx, py0 = PORTRAIT.top + ph * 0.42;
    c.save();
    c.translate(CX, CY);
    c.scale(SIZE, SIZE);
    c.translate(-CX, -CY);
    c.translate(px0, py0);
    c.rotate((PORTRAIT.rot * Math.PI) / 180);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.drawImage(pictureFor(cfg.dark), -pw / 2, -ph * 0.42, pw, ph);
    c.restore();
    // no fade at the bottom: she is the centrepiece, so she stays fully visible down to the edge
    if (planeTex) planeTex.needsUpdate = true;
  }

  /* Light theme (owner's reference, turned over): the paper is a touch brighter where light falls in from the two
     top corners. Painted behind everything so text is never washed out (in dark the same light is a screen-blended
     CSS layer). Fades out before the visible left/right edges, so wider screens show no seam. */
  function paintPaperLight(c: CanvasRenderingContext2D) {
    const { x, y, w, h } = cfg.rect;
    const glow = (gx: number, gy: number, rx: number, ry: number, a: number) => {
      c.save();
      c.translate(gx, gy);
      c.scale(1, ry / rx);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(0.45, `rgba(255,255,255,${a * 0.45})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(-rx, -rx, rx * 2, rx * 2);
      c.restore();
    };
    glow(x + w * 0.11, y, w * 0.16, h * 0.22, 0.7);
    glow(x + w * 0.84, y, w * 0.17, h * 0.2, 0.65);
    glow(x + w * 0.95, y, w * 0.11, h * 0.3, 0.5);
    c.fillStyle = cfg.bg;
    const hex = String(c.fillStyle).replace("#", "");
    const [r0, g0, b0] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0);
    const edge = (from: number, to: number) => {
      const g = c.createLinearGradient(from, 0, to, 0);
      g.addColorStop(0, `rgba(${r0},${g0},${b0},1)`);
      g.addColorStop(1, `rgba(${r0},${g0},${b0},0)`);
      c.fillStyle = g;
      c.fillRect(Math.min(from, to), -MY, Math.abs(to - from), DH + MY + MB);
    };
    edge(x, x + 90);
    edge(x + w, x + w - 90);
  }

  function buildPlane() {
    if (plane) { scene.remove(plane); (plane.geometry as THREE_NS.BufferGeometry).dispose(); (plane.material as THREE_NS.Material).dispose(); planeTex?.dispose(); }
    backdrop = null;
    K = kFor(cfg);
    paintBackdrop(0);
    planeTex = new THREE.CanvasTexture(backdrop!);
    planeTex.colorSpace = THREE.SRGBColorSpace;
    planeTex.anisotropy = 8;
    // the backdrop is painted at screen resolution, so sample it directly: mipmaps would only blur it
    planeTex.generateMipmaps = false;
    planeTex.minFilter = THREE.LinearFilter;
    plane = new THREE.Mesh(new THREE.PlaneGeometry(DW + MX * 2, DH + MY + MB), new THREE.MeshBasicMaterial({ map: planeTex, toneMapped: false }));
    planeBase.x = DW / 2 - CX; planeBase.y = CY - (DH + MB - MY) / 2;
    plane.position.set(planeBase.x, planeBase.y, 0);
    plane.frustumCulled = false;
    scene.add(plane);
  }

  /* ---- panels: thin curved plates ---- */
  function bend(shader: { uniforms: Record<string, { value: number }>; vertexShader: string }, curve: { value: number }) {
    shader.uniforms.uCurve = curve;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uCurve;")
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        { float th_ = position.x * uCurve; float c_ = cos(th_); float s_ = sin(th_);
          objectNormal = vec3(objectNormal.x * c_ + objectNormal.z * s_, objectNormal.y, -objectNormal.x * s_ + objectNormal.z * c_); }`)
      .replace("#include <begin_vertex>", `float th_ = position.x * uCurve; float r_ = 1.0 / uCurve + position.z;
        vec3 transformed = vec3(r_ * sin(th_), position.y, position.z * cos(th_) - 2.0 * sin(th_ * 0.5) * sin(th_ * 0.5) / uCurve);`);
  }

  function subdivide(g: THREE_NS.BufferGeometry) {
    const pos = g.getAttribute("position") as THREE_NS.BufferAttribute;
    const nor = g.getAttribute("normal") as THREE_NS.BufferAttribute;
    const uv = g.getAttribute("uv") as THREE_NS.BufferAttribute;
    const P: number[] = [], N: number[] = [], U: number[] = [];
    const v3 = (a: THREE_NS.BufferAttribute, i: number) => [a.getX(i), a.getY(i), a.getZ(i)];
    const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const nrm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    for (let t = 0; t < pos.count / 3; t++) {
      const i = t * 3;
      const p = [v3(pos, i), v3(pos, i + 1), v3(pos, i + 2)];
      const n = [v3(nor, i), v3(nor, i + 1), v3(nor, i + 2)];
      const u = [[uv.getX(i), uv.getY(i)], [uv.getX(i + 1), uv.getY(i + 1)], [uv.getX(i + 2), uv.getY(i + 2)]];
      const pm = [mid(p[0], p[1]), mid(p[1], p[2]), mid(p[2], p[0])];
      const nm = [nrm(mid(n[0], n[1])), nrm(mid(n[1], n[2])), nrm(mid(n[2], n[0]))];
      const um = [[(u[0][0] + u[1][0]) / 2, (u[0][1] + u[1][1]) / 2], [(u[1][0] + u[2][0]) / 2, (u[1][1] + u[2][1]) / 2], [(u[2][0] + u[0][0]) / 2, (u[2][1] + u[0][1]) / 2]];
      const allP = [...p, ...pm], allN = [...n, ...nm], allU = [...u, ...um];
      [[0, 3, 5], [3, 1, 4], [5, 4, 2], [3, 4, 5]].forEach((tr) => tr.forEach((k) => { P.push(...allP[k]); N.push(...allN[k]); U.push(allU[k][0], allU[k][1]); }));
    }
    g.dispose();
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    out.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    return out;
  }

  function makePane(w: number, h: number, r: number, depth: number) {
    const x = -w / 2, y = -h / 2;
    const s = new THREE.Shape();
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    let g: THREE_NS.BufferGeometry = new THREE.ExtrudeGeometry(s, { depth, curveSegments: 12, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    for (let i = 0; i < 4; i++) g = subdivide(g);
    return g;
  }

  function buildPanels() {
    panels.forEach((p) => ring.remove(p.g));
    panels.length = 0;
    if (!cfg.ring) return;                                       // the version without the ring: her alone
    // every pane of one size shares one body: subdividing it is the slowest part of building the scene
    const bodies = new Map<string, THREE_NS.BufferGeometry>();
    for (const p of PANELS) {
      const curve = { value: 1 / R };
      const r = Math.min(24, p.h * 0.22);
      const mat = own(new THREE.MeshPhysicalMaterial({
        color: 0xffffff, metalness: 0, roughness: 0.3,          // roughness = how much the glass blurs what is behind it
        transmission: 1, thickness: 0, ior: 1,                    // frosted only: blurs what is behind, no bending at the edges
        specularIntensity: 0,                                     // no glare, no shiny rim
      }));
      mat.onBeforeCompile = (sh) => bend(sh as never, curve);
      const bk = `${p.w}|${p.h}|${r}`;
      if (!bodies.has(bk)) bodies.set(bk, own(makePane(p.w, p.h, r, 1)));
      const body = new THREE.Mesh(bodies.get(bk)!, mat);
      body.frustumCulled = false;

      const tex = own(new THREE.CanvasTexture(faceCanvas(p, p.w, p.h, cfg.dark, cfg.font, cfg.mono, cfg.tw)));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const fm = own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
      fm.onBeforeCompile = (sh) => bend(sh as never, curve);
      const face = new THREE.Mesh(own(new THREE.PlaneGeometry(p.w, p.h, 30, 1)), fm);
      face.position.z = 1.0;
      face.renderOrder = 5;
      face.frustumCulled = false;

      const st = own(new THREE.CanvasTexture(shadowCanvas(p.w, p.h, cfg.dark)));
      st.colorSpace = THREE.SRGBColorSpace;
      const sm = own(new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false }));
      sm.onBeforeCompile = (sh) => bend(sh as never, curve);
      const shadow = new THREE.Mesh(own(new THREE.PlaneGeometry(p.w + 60, p.h + 60, 32, 1)), sm);
      shadow.position.set(0, -8, -8);
      shadow.renderOrder = 1;
      shadow.frustumCulled = false;

      const g = new THREE.Group();
      g.add(shadow, body, face);
      g.rotation.order = "YXZ";
      ring.add(g);
      mat.transparent = true;
      panels.push({ g, curve, p, mats: [mat, fm, sm] });
    }
  }

  function frameCamera() {
    const fullW = DW * 2, fullH = DH * 2;
    camera.fov = (2 * Math.atan(fullH / 2 / D) * 180) / Math.PI;
    camera.aspect = fullW / fullH;
    camera.position.set(0, 0, D);
    const { rect } = cfg;
    camera.setViewOffset(fullW, fullH, rect.x - CX + fullW / 2, rect.y - CY + fullH / 2, rect.w, rect.h);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(Math.round(rect.w * cfg.u), Math.round(rect.h * cfg.u), false);
    scene.background = new THREE.Color(cfg.bg);
  }

  function pose(time: number) {
    const realDt = Math.max(0, time - lastT);   // real time since the last frame
    lastT = time;
    // entrance on the page's clock: settles in 1.1 s from the first frame, together with the portrait's fade
    const intro = still ? 1 : expo(clamp(time / 1100));
    if (!dragging) {
      // step the spring on real elapsed time (in 16 ms slices), so it settles in ~1.5 s even when frames are slow
      let left = Math.min(1000, realDt);
      while (left > 0) {
        const h = Math.min(16, left); left -= h;
        const target = Math.round(theta / HOME) * HOME;  // the nearest home frame
        vel += (SPRING * (target - theta) - DAMP * vel) * h;
        theta += vel * h;
      }
      const target = Math.round(theta / HOME) * HOME;
      if (Math.abs(target - theta) < 1e-5 && Math.abs(vel) < 1e-7) { theta = target; vel = 0; }
    }
    const spin = theta + (1 - intro) * 0.35;            // plus a short entrance spin
    if (!still) {
      const e = Math.min(1, realDt * 0.004);               // ease toward the cursor
      cur.x += (aim.x - cur.x) * e; cur.y += (aim.y - cur.y) * e;
    }
    if (plane) {
      const z = still ? 1 : 1.02 - 0.02 * expo(clamp(time / 2400));   // she settles in over 2.4 s
      plane.scale.setScalar(z);
      plane.position.set(planeBase.x * z - cur.x * 8, planeBase.y * z + cur.y * 5, 0);
    }
    ring.position.set(cur.x * 5, -cur.y * 3, 0);           // the cards drift the other way
    ring.rotation.set(PITCH, 0, ROLL);
    ring.scale.setScalar((0.96 + 0.04 * intro) * SIZE);
    for (const { g, p, mats } of panels) {
      const a = (p.a * Math.PI) / 180 + spin;
      g.position.set(R * Math.sin(a), -p.y, R * Math.cos(a));
      g.rotation.set(0, a, (p.tilt * Math.PI) / 180);
      // fully there across the front, gone by the time it would pass behind her
      const c = Math.cos(a);
      const f = smooth(clamp(c / 0.25));             // fully there until ~75° round, gone only at the very side
      g.visible = f > 0.01;
      for (const m of mats) m.opacity = f;
    }
  }

  function frame() {
    if (disposed) return;
    pose(performance.now() - t0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting && !disposed) raf = requestAnimationFrame(frame);
  });
  io.observe(canvas);

  const api: RingController = {
    grab() { dragging = true; vel = 0; },
    pointer(nx, ny) { aim.x = Math.max(-1, Math.min(1, nx)); aim.y = Math.max(-1, Math.min(1, ny)); },
    drag(dx) { theta += dx * PER_PX; },
    drop(v) { dragging = false; vel = Math.max(-0.004, Math.min(0.004, v * PER_PX)); },
    configure(next) {
      const k = `${next.ring}|${next.wide}|${next.bg}|${next.dark}|${Math.round(next.sx / 4)}|${next.font}|${next.mono}|${next.tw}`;
      cfg = next;
      frameCamera();
      if (k !== key) {
        key = k;
        owned.splice(0).forEach((d) => d.dispose());
        buildPlane();
        buildPanels();
      } else if (kFor(next) !== K) {
        buildPlane();
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      owned.splice(0).forEach((d) => d.dispose());
      planeTex?.dispose();
      renderer.dispose();
    },
  };
  api.configure(initial);
  raf = requestAnimationFrame(frame);
  return api;
}
