"use client";

// Chaos → order, one ring (owner's pick, refined Dec 2026).
// Chaos: a loose, restless band of dots around the problem: different sizes and depths, drifting both ways.
// Order: the band tightens into one thin ring of evenly spaced dots around the fix; it draws itself clockwise, and a
// soft highlight travels slowly round it like a dial. The centre stays clear, so words never sit on dots.
// Everything is drawn inside the field's own square, so nothing can spill onto the title or the arc.
// The timeline only moves `state.m` (0 chaos, 1 order) and `state.k` (pair); every frame the drawing eases toward
// that, so even a jumpy mouse wheel reads as smooth.
import { gsap } from "@/lib/gsap";
import { Check } from "lucide-react";
import { N, PAIRS } from "../content";
import type { StageBuild } from "./shared";

const COUNT = 420;     // dots
const SLOTS = 140;     // places on the ring (three dots share each, so the ring reads as one clean line)
const RING = 0.44;     // ring radius, share of the field's width
const BAND = [0.36, 0.5] as const; // where the chaotic band lives (inside the field, outside the words)

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const easeInOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function RingView() {
  return (
    <div data-field className="relative size-(--d)">
      <canvas data-field-canvas className="pointer-events-none absolute inset-0 h-full w-full" />
      {/* a faint glow inside the ring while the fix shows: calm and contained, against the open, restless problem */}
      <div
        data-field-glow
        className="pointer-events-none absolute inset-[9%] rounded-full"
        style={{ background: "radial-gradient(closest-side, rgba(214,211,202,.07), rgba(214,211,202,.025) 65%, transparent)" }}
      />
      {PAIRS.map((p) => (
        // centred by layout (not a translate), so the animation's own movement can never knock it off centre
        <div key={p.name} className="absolute inset-0 flex items-center justify-center"><div data-rp className="w-[56%] text-center">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">The problem</p>
          <h3 className="mb-3 text-[clamp(24px,2.3vw,32px)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--lp-ink)]">{p.name}</h3>
          <p className="text-[clamp(14px,1.15vw,16px)] leading-[1.5] text-[var(--lp-ink-sub)]">{p.problem}</p>
        </div></div>
      ))}
      {PAIRS.map((p) => (
        <div key={p.name} className="absolute inset-0 flex items-center justify-center"><div data-rf className="w-[56%] text-center">
          <p className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink)]">
            <Check className="size-3" strokeWidth={2.5} aria-hidden /> The fix
          </p>
          <p className="text-[clamp(18px,1.6vw,22px)] font-medium leading-[1.35] tracking-[-0.015em] text-[var(--lp-ink)]">{p.fix}</p>
        </div></div>
      ))}
    </div>
  );
}

export const buildRing: StageBuild = ({ tl, root, t }) => {
  const box = root.querySelector<HTMLElement>("[data-field]")!;
  const canvas = root.querySelector<HTMLCanvasElement>("[data-field-canvas]")!;
  const ctx = canvas.getContext("2d")!;
  const ink = getComputedStyle(box).getPropertyValue("--lp-ink").trim() || "#d6d3ca";
  const rnd = seeded(11);

  const dots = Array.from({ length: COUNT }, (_, k) => {
    const slot = k % SLOTS;
    const a = (slot / SLOTS) * Math.PI * 2;
    // chaos: most dots near the middle of the band, a few strays towards its edges
    const g = (rnd() + rnd() + rnd()) / 3;                 // roughly bell-shaped
    const r = BAND[0] + g * (BAND[1] - BAND[0]);
    const depth = rnd();                                    // near dots are bigger and brighter
    return {
      a: rnd() * Math.PI * 2, r,
      w: (rnd() < 0.5 ? -1 : 1) * (0.05 + rnd() * 0.22),    // drift speed, both ways: turbulence
      br: 0.008 + rnd() * 0.018, bf: 0.4 + rnd() * 0.9, ph: rnd() * Math.PI * 2,
      sz: 0.6 + depth * 1.6, al: 0.14 + depth * 0.4,
      oa: a,                                                // its place on the ring
      lag: (slot / SLOTS) * 0.45,                           // the ring draws itself clockwise
    };
  });

  const state = { m: 0, k: 0 };
  let shown = 0, last = 0, visible = false;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
  io.observe(canvas);

  const tick = (time: number) => {
    const dt = Math.min(0.05, last ? time - last : 0.016);
    last = time;
    shown += (state.m - shown) * (1 - Math.exp(-dt * 6));  // ease toward the scroll position
    if (!visible) return;
    const W = canvas.clientWidth;
    if (!W) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(W * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, W);
    const c = W / 2;
    const spin = time * 0.04 + state.k * 0.5;               // the ring turns very slowly
    const head = time * 0.45;                               // the travelling highlight
    ctx.fillStyle = ink;
    for (const d of dots) {
      const e = easeInOut((shown - d.lag) / 0.55);
      // chaos place: drifting round the band, breathing in and out
      const ca = d.a + time * d.w + state.k * 1.3;
      const cr = d.r + Math.sin(time * d.bf + d.ph) * d.br;
      // order place: its slot on the ring
      const oa = d.oa + spin;
      const a = ca + ((((oa - ca) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * e;   // shortest way round
      const r = cr + (RING - cr) * e;
      const x = c + Math.cos(a) * r * W, y = c + Math.sin(a) * r * W;
      const glow = Math.pow((1 + Math.cos(oa - head)) / 2, 3);
      ctx.globalAlpha = d.al + ((0.22 + 0.38 * glow) - d.al) * e;  // three dots share a slot, so ~0.6–0.95 together
      ctx.beginPath();
      ctx.arc(x, y, d.sz + (1.05 - d.sz) * e, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  gsap.ticker.add(tick);

  const probs = gsap.utils.toArray<HTMLElement>("[data-rp]", root);
  const fixes = gsap.utils.toArray<HTMLElement>("[data-rf]", root);
  const glow = root.querySelector<HTMLElement>("[data-field-glow]")!;
  const ir = { immediateRender: false };
  const HIDE = { autoAlpha: 0, filter: "blur(8px)", y: 12 };
  const SHOW = { autoAlpha: 1, filter: "blur(0px)", y: 0 };
  const GONE = { autoAlpha: 0, filter: "blur(8px)", y: -12 };

  // the timeline owns these from the start (set in code, never by a CSS class)
  gsap.set([...probs.slice(1), ...fixes], HIDE);
  gsap.set(probs[0], SHOW);
  gsap.set(glow, { autoAlpha: 0 });

  PAIRS.forEach((_, i) => {
    const at = t.fixAt(i);
    // problem leaves, the band tightens into the ring, then the fix settles in (a clear pause in between)
    tl.fromTo(probs[i], SHOW, { ...GONE, duration: 0.3, ease: "power2.in", ...ir }, at)
      .fromTo(state, { m: 0, k: i }, { m: 1, k: i, duration: 1, ease: "none", ...ir }, at)
      .fromTo(glow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ...ir }, at + 0.5)
      .fromTo(fixes[i], HIDE, { ...SHOW, duration: 0.4, ease: "power3.out", ...ir }, at + 0.62);
    if (i < N - 1) {
      const n = t.nextAt(i);
      tl.fromTo(fixes[i], SHOW, { ...GONE, duration: 0.3, ease: "power2.in", ...ir }, n)
        .fromTo(glow, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3, ...ir }, n)
        .fromTo(state, { m: 1, k: i }, { m: 0, k: i + 1, duration: 0.9, ease: "none", ...ir }, n)
        .fromTo(probs[i + 1], HIDE, { ...SHOW, duration: 0.4, ease: "power3.out", ...ir }, n + 0.5);
    }
  });

  return () => { gsap.ticker.remove(tick); io.disconnect(); };
};
