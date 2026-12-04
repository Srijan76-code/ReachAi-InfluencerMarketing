"use client";

// The ring (owner's pick "one ring, two moods", then the "dial", Dec 2026).
// Problem: a loose, restless band of dots, noise pushing them in and out. Everything inside it stays inside it.
// Fix: the dots melt into a dial of fine ticks, the same ticks as the wheel on the left, and the ticks light up one
// after another while the fix is showing, so the dial is complete exactly as the fix ends. No circle line, no glow.
// It is a pure function of the numbers the scene driver hands over every frame: `m` (0 problem, 1 fix), `k` (scroll
// progress through the pairs, which turns the dots slowly) and `q` (0 → 1 through the fix). Drawn inside the field's square.
import { Content } from "./Visuals";

const RING = 0.44;      // ring radius, share of the field's width
const TAU = Math.PI * 2;
const TOP = -Math.PI / 2;

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function RingView() {
  return (
    <div data-field className="relative size-(--d)">
      <canvas data-field-canvas className="pointer-events-none absolute inset-0 h-full w-full" />
      <Content />
    </div>
  );
}

export type RingFrame = { time: number; m: number; k: number; q: number };

export function createRing(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>("[data-field]")!;
  const canvas = root.querySelector<HTMLCanvasElement>("[data-field-canvas]")!;
  const ctx = canvas.getContext("2d")!;
  const ink = getComputedStyle(box).getPropertyValue("--lp-ink").trim() || "#d6d3ca";

  const rnd = seeded(11);
  const COUNT = 300;
  const dots = Array.from({ length: COUNT }, (_, j) => ({
    a: (j / COUNT) * TAU,
    f1: 0.4 + rnd() * 0.9, p1: rnd() * TAU, f2: 0.7 + rnd() * 1.3, p2: rnd() * TAU, amp: 0.5 + rnd(),
    sz: 0.7 + rnd() * 1.3, al: 0.3 + rnd() * 0.5,
    lag: (j / COUNT) * 0.2,                                 // the calm travels once round, clockwise
  }));

  let visible = false;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
  io.observe(canvas);

  let W = 0;                                    // the canvas's width, kept by an observer (reading clientWidth every frame forces a layout)
  const ro = new ResizeObserver(([e]) => { W = e.contentRect.width; });
  ro.observe(canvas);

  const draw = ({ time, m, k, q }: RingFrame) => {
    if (!visible) return;
    if (!W) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(W * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, W);
    const c = W / 2, spin = time * 0.035 + k * 0.5, R = RING * W;
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = "round";

    // the dots: loose and restless (kept in a band that stays clear of the words), melting into the line as the calm reaches them
    for (const d of dots) {
      const e = ease((m - d.lag) / 0.8);
      const ang = d.a + spin;
      const wave = Math.sin(ang * 3 + time * 0.5 + k) * 0.04 + Math.sin(ang * 7 - time * 0.8) * 0.022;
      const own = Math.sin(time * d.f1 + d.p1) * 0.034 * d.amp + Math.sin(time * d.f2 + d.p2) * 0.02;
      const r = RING + (1 - e) * (wave + own) * 0.9;
      const th = ang + (1 - e) * Math.sin(time * d.f2 * 1.3 + d.p1) * 0.04;
      ctx.globalAlpha = d.al * (1 - e * e) * 0.95;
      if (ctx.globalAlpha < 0.01) continue;
      ctx.beginPath();
      ctx.arc(c + Math.cos(th) * r * W, c + Math.sin(th) * r * W, lerp(d.sz, 1.1, e), 0, TAU);
      ctx.fill();
    }

    // the dial: ticks appear clockwise from the top as the calm travels round, and light up as the fix goes on
    const line = ease(m);
    if (line < 0.01) return;
    const TICKS = 96, shown = clamp01(line * 1.15) * TICKS, lit = q * TICKS;
    for (let i = 0; i < TICKS; i++) {
      if (i > shown) break;
      const a = TOP + (i / TICKS) * TAU;
      const on = i < lit;
      const head = Math.max(0, 1 - Math.abs(i - lit) / 3);   // the tick being reached glows a little longer
      ctx.globalAlpha = line * (on ? 0.85 : 0.16 + head * 0.5);
      ctx.lineWidth = on ? 1.3 : 1;
      const len = 5 + head * 4;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * (R - 5), c + Math.sin(a) * (R - 5));
      ctx.lineTo(c + Math.cos(a) * (R - 5 + len), c + Math.sin(a) * (R - 5 + len));
      ctx.stroke();
    }
  };
  return { draw, dispose: () => { io.disconnect(); ro.disconnect(); } };
}
