// The dot field behind every chaos → order stage. One canvas, a few hundred dots, each with two places: a spot in a
// drifting cloud (chaos) and a spot in an ordered layout (order). The timeline only moves `state.m` (0 = chaos,
// 1 = order) and `state.k` (which pair, used to turn the cloud). The field eases toward that every frame, so even a
// jumpy mouse wheel reads as smooth motion, and each dot starts a moment after its neighbours, so it moves as a wave.
import { gsap } from "@/lib/gsap";

export type Pt = { x: number; y: number };

export type FieldOpts = {
  count: number;
  /** ordered place of dot k (of n), in disc units around the centre (the disc is 1 wide) */
  order: (k: number, n: number, rnd: () => number) => Pt;
  /** where the ordered layout is centred, in disc units from the disc's centre */
  orderAt?: Pt;
  /** where the cloud is centred, and how wide it spreads */
  cloudAt?: Pt;
  spread?: number;
  /** slow turn of the ordered layout, radians per second (keeps it alive) */
  spin?: number;
  /** how much the cloud swirls round its centre, radians per second */
  swirl?: number;
  /** 0 clears every frame; 0.1–0.3 leaves soft trails */
  trails?: number;
  size?: [number, number];
  alpha?: [number, number];
};

// small seeded random, so the field looks the same on every visit
export function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const LAG = 0.35;
const easeInOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function createField(canvas: HTMLCanvasElement, box: HTMLElement, o: FieldOpts) {
  const ctx = canvas.getContext("2d")!;
  const ink = getComputedStyle(box).getPropertyValue("--lp-ink").trim() || "#d6d3ca";
  const rnd = seeded(7);
  const [s0, s1] = o.size ?? [0.8, 1.9];
  const [a0, a1] = o.alpha ?? [0.3, 0.9];
  const spread = o.spread ?? 0.62;
  const cAt = o.cloudAt ?? { x: 0, y: 0 };
  const oAt = o.orderAt ?? { x: 0, y: 0 };

  const dots = Array.from({ length: o.count }, (_, k) => {
    const a = rnd() * Math.PI * 2;
    const d = 0.12 + Math.pow(rnd(), 0.75) * spread;     // dense near the middle, thinning out
    const p = o.order(k, o.count, rnd);
    return {
      cx: Math.cos(a) * d, cy: Math.sin(a) * d * 0.86, cd: d,
      ox: p.x, oy: p.y,
      lag: rnd() * LAG,
      ph: rnd() * Math.PI * 2, ph2: rnd() * Math.PI * 2,
      sz: s0 + rnd() * (s1 - s0),
    };
  });

  const state = { m: 0, k: 0 };
  let shown = { m: 0, k: 0 };      // what is drawn: eases toward `state`
  let visible = false;
  let last = 0;

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
  io.observe(canvas);

  const tick = (time: number) => {
    const dt = Math.min(0.05, last ? time - last : 0.016);
    last = time;
    const f = 1 - Math.exp(-dt * 7);                      // about 0.15 per frame at 60 fps
    shown = { m: shown.m + (state.m - shown.m) * f, k: shown.k + (state.k - shown.k) * f };
    if (!visible) return;

    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (o.trails) {
      // fade what was drawn towards transparent (not towards a colour), so the trails never cover anything nearby
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = o.trails;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    } else {
      ctx.clearRect(0, 0, W, H);
    }

    const S = box.offsetWidth, mx = W / 2, my = H / 2;
    const turn = shown.k * 0.9;
    const spin = (o.spin ?? 0.05) * time;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    ctx.fillStyle = ink;
    for (const p of dots) {
      const e = easeInOut((shown.m - p.lag) / (1 - LAG));
      // chaos: the cloud turns per pair, swirls slowly (inner dots faster) and every dot wanders a little
      const sw = turn + (o.swirl ?? 0.05) * time * (1.2 - p.cd);
      const c = Math.cos(sw), s = Math.sin(sw);
      const wx = Math.sin(time * 0.6 + p.ph) * 0.016 + Math.sin(time * 1.3 + p.ph2) * 0.008;
      const wy = Math.cos(time * 0.5 + p.ph2) * 0.016 + Math.cos(time * 1.1 + p.ph) * 0.008;
      const chx = cAt.x + p.cx * c - p.cy * s + wx;
      const chy = cAt.y + p.cx * s + p.cy * c + wy;
      // order: the layout, slowly turning
      const orx = oAt.x + p.ox * cs - p.oy * sn;
      const ory = oAt.y + p.ox * sn + p.oy * cs;
      const x = mx + (chx + (orx - chx) * e) * S;
      const y = my + (chy + (ory - chy) * e) * S;
      ctx.globalAlpha = a0 + (a1 - a0) * e;
      ctx.beginPath();
      ctx.arc(x, y, p.sz * (1 - 0.2 * e), 0, Math.PI * 2);
      ctx.fill();
    }
  };

  gsap.ticker.add(tick);
  return {
    state,
    destroy: () => { gsap.ticker.remove(tick); io.disconnect(); },
  };
}

// ---- ordered layouts (disc units, centred on 0) ----

/** three concentric rings, evenly spaced */
export const rings = (radii: number[]) => (k: number, n: number, rnd: () => number): Pt => {
  const ring = radii[k % radii.length];
  const per = n / radii.length;
  const b = (Math.floor(k / radii.length) / per) * Math.PI * 2 + (k % radii.length) * 0.07 + (rnd() - 0.5) * 0.004;
  return { x: Math.cos(b) * ring, y: Math.sin(b) * ring };
};

/** a filled disc, sunflower-spaced (even, natural-looking) */
export const sunflower = (radius: number) => (k: number, n: number): Pt => {
  const r = Math.sqrt((k + 0.5) / n) * radius;
  const a = k * 2.399963229728653;                     // golden angle
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
};

/** a band between two radii, for a flowing current */
export const band = (inner: number, outer: number) => (k: number, n: number, rnd: () => number): Pt => {
  const r = inner + rnd() * (outer - inner);
  const a = (k / n) * Math.PI * 2 * 7 + rnd() * 0.3;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
};
