"use client";

// Stage 3 · Chaos → order. The problem sits in a drifting cloud of dots (noise, guessing). Scrolling pulls the dots
// into clean rings around the fix; the next problem scatters them again. Drawn on one canvas (about 600 dots),
// redrawn only while something moves; positions are mixed in code from two layouts.
import { gsap } from "@/lib/gsap";
import { N, PAIRS } from "../content";
import { FixFace, ProblemFace, type StageBuild } from "./shared";

const COUNT = 620;
const RINGS = [0.5, 0.465, 0.43]; // ordered layout: three rings, as fractions of the disc size

export function DotsView() {
  return (
    <div data-dots className="relative size-(--s)">
      <canvas data-dots-canvas className="pointer-events-none absolute -inset-[25%] h-[150%] w-[150%]" />
      {PAIRS.map((p, i) => (
        <div key={p.name} data-dp className={`absolute left-[16%] top-[28%] w-[68%] text-[var(--lp-ink)] ${i ? "invisible" : ""}`}>
          <ProblemFace p={p} i={i} />
        </div>
      ))}
      {PAIRS.map((p) => (
        <div key={p.name} data-df className="invisible absolute left-[16%] top-[30%] w-[68%] text-[var(--lp-ink)]">
          <FixFace p={p} dark />
        </div>
      ))}
    </div>
  );
}

// small seeded random, so the cloud looks the same on every visit
function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export const buildDots: StageBuild = ({ tl, root, t }) => {
  const box = root.querySelector<HTMLElement>("[data-dots]")!;
  const canvas = root.querySelector<HTMLCanvasElement>("[data-dots-canvas]")!;
  const ctx = canvas.getContext("2d")!;
  const probs = gsap.utils.toArray<HTMLElement>("[data-dp]", root);
  const fixes = gsap.utils.toArray<HTMLElement>("[data-df]", root);
  const ink = getComputedStyle(box).getPropertyValue("--lp-ink").trim() || "#d6d3ca";
  const ir = { immediateRender: false };

  // two layouts per dot, in disc-size units around the centre: a cloud, and a place on one of the rings
  const r = rand(7);
  const dots = Array.from({ length: COUNT }, (_, k) => {
    const a = r() * Math.PI * 2;
    const d = 0.18 + Math.pow(r(), 0.7) * 0.62;          // cloud: dense near the middle, thinning out
    const ring = RINGS[k % RINGS.length];
    const b = (Math.floor(k / RINGS.length) / (COUNT / RINGS.length)) * Math.PI * 2 + (k % RINGS.length) * 0.07; // evenly round each ring
    return {
      cx: Math.cos(a) * d, cy: Math.sin(a) * d * 0.86,
      ox: Math.cos(b) * ring, oy: Math.sin(b) * ring,
      lag: r() * 0.35,                                     // each dot starts a little later than the last
      ph: r() * Math.PI * 2, sz: 0.8 + r() * 1.1,
    };
  });

  const state = { m: 0, k: 0 };                            // m: 0 = cloud, 1 = rings; k: which pair (turns the cloud)
  let time = 0;
  const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  const draw = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const S = box.offsetWidth, mx = W / 2, my = H / 2;
    const turn = state.k * 0.9, cs = Math.cos(turn), sn = Math.sin(turn);
    ctx.fillStyle = ink;
    for (const p of dots) {
      const e = ease((state.m - p.lag) / (1 - 0.35));
      const wob = (1 - e) * 0.012;                         // the cloud drifts; the rings hold still
      const cx = p.cx * cs - p.cy * sn + Math.cos(time + p.ph) * wob;
      const cy = p.cx * sn + p.cy * cs + Math.sin(time * 1.3 + p.ph) * wob;
      const x = mx + (cx + (p.ox - cx) * e) * S;
      const y = my + (cy + (p.oy - cy) * e) * S;
      ctx.globalAlpha = 0.28 + 0.6 * e;
      ctx.beginPath();
      ctx.arc(x, y, p.sz * (1 - 0.25 * e), 0, Math.PI * 2);
      ctx.fill();
    }
  };
  // the cloud keeps drifting gently while it is on screen
  const tick = (tm: number) => { time = tm * 0.6; if (state.m < 0.999) draw(); };
  gsap.ticker.add(tick);
  draw();

  // set the starting state here, not with a CSS class: the timeline owns these from now on
  gsap.set([...probs.slice(1), ...fixes], { autoAlpha: 0, filter: "blur(8px)" });
  gsap.set(probs[0], { autoAlpha: 1, filter: "blur(0px)" });

  PAIRS.forEach((_, i) => {
    const at = t.fixAt(i);
    tl.fromTo(state, { m: 0, k: i }, { m: 1, k: i, duration: 0.9, onUpdate: draw, ...ir }, at)
      .fromTo(probs[i], { autoAlpha: 1, filter: "blur(0px)" }, { autoAlpha: 0, filter: "blur(8px)", duration: 0.3, ...ir }, at)
      .fromTo(fixes[i], { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.35, ...ir }, at + 0.55);
    if (i < N - 1) {
      const n = t.nextAt(i);
      // the rings burst back into a (turned) cloud for the next problem
      tl.fromTo(state, { m: 1, k: i }, { m: 0, k: i + 1, duration: 0.8, onUpdate: draw, ...ir }, n)
        .fromTo(fixes[i], { autoAlpha: 1, filter: "blur(0px)" }, { autoAlpha: 0, filter: "blur(8px)", duration: 0.3, ...ir }, n)
        .fromTo(probs[i + 1], { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.35, ...ir }, n + 0.45);
    }
  });

  return () => gsap.ticker.remove(tick);
};
