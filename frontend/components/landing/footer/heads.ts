// Falling creator heads (owner, Dec 21; reference: 108.supply's footer, where heads pop out of the cursor and bounce off the dot logo).
// Move the mouse across the footer's call to action and every so often a creator's face pops out under the cursor, hops up, falls,
// lands on the dot wordmark (pressing a dent into it), bounces off once and drops out of the screen. A tap does the same on touch screens.
// Viewport coordinates, one fixed layer, at most MAX_ALIVE at a time. Reduced motion: nothing.
import type { DotsHandle } from "./dots";

const P = { gravity: 2600, sinkMs: 130, sinkDepth: 0.65, dentDepth: 1.9, launch: 0.8, minLaunch: 1050, spin: 420, hopUp: 380 };
const MAX_ALIVE = 6, MIN_GAP_MS = 160;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

type Head = {
  el: HTMLImageElement; x: number; y: number; vx: number; vy: number; r: number; vr: number; hits: number; side: number; born: number;
  sink?: { t: number; y: number; depth: number; vx: number; vy: number; id: number; n: { x: number; y: number } };
};

export function createHeads(zone: HTMLElement, faces: string[], dots: () => DotsHandle | null) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !faces.length) return () => {};
  let layer: HTMLDivElement | null = null;
  let order: string[] = [], next = 0;
  const heads: Head[] = [];
  let raf = 0, last = 0, lastDrop = 0;
  let from: { x: number; y: number } | null = null;
  const shuffle = (a: string[]) => a.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map(([, v]) => v);

  const ensure = () => {
    if (layer) return;
    layer = document.createElement("div");
    layer.className = "ft-heads";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    order = shuffle(faces);
    order.forEach((src) => { const i = new Image(); i.decoding = "async"; i.src = src; });
  };

  const tick = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    const d = dots();
    for (let i = heads.length - 1; i >= 0; i--) {
      const h = heads[i], half = h.el.offsetWidth / 2;
      if (h.sink) {
        // pressing into the dots: sink a little, then launch off the surface
        const t = Math.min(1, (now - h.sink.t) / P.sinkMs), dip = h.sink.depth * Math.sin((t * Math.PI) / 2);
        h.y = h.sink.y + dip;
        h.r += h.vr * dt * (1 - t);
        d?.pressSet(h.sink.id, dip * P.dentDepth);
        if (t >= 1) {
          d?.pressEnd(h.sink.id);
          const speed = Math.max(P.minLaunch, h.sink.vy * P.launch);
          const { x: nx, y: ny } = h.sink.n;
          const len = Math.hypot(h.sink.vx, h.sink.vy) || 1, ix = h.sink.vx / len, iy = h.sink.vy / len, dot = ix * nx + iy * ny;
          let rx = ix - 2 * dot * nx + rand(-0.06, 0.06), ry = Math.min(-0.35, iy - 2 * dot * ny);
          const rl = Math.hypot(rx, ry);
          rx = (rx / rl) * speed; ry = (ry / rl) * speed;
          h.vx = rx;   // bounced off the letters' surface, like a ball off a slope
          h.vy = ry;
          h.vr = (Math.sign(h.vx) || h.side) * P.spin * rand(0.8, 1.2) * Math.min(1, Math.abs(h.vx) / 400 + 0.25);
          h.sink = undefined;
        }
      } else {
        h.vy += P.gravity * dt;
        h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt;
        if (d && h.vy > 0 && h.hits < 1 && d.hit(h.x, h.y + half * 0.8, half * 0.5)) {
          const hard = Math.min(1, h.vy / 1600);
          h.side = h.x < window.innerWidth / 2 ? -1 : 1;
          h.hits++;
          h.sink = { t: now, y: h.y, depth: half * P.sinkDepth * (0.5 + 0.5 * hard), vx: h.vx, vy: h.vy, id: d.press(h.x, h.y + half * 0.8), n: d.normal(h.x, h.y + half * 0.8) };
        }
      }
      const pop = Math.min(1, (now - h.born) / 600);
      const scale = pop >= 1 ? 1 : 1 - Math.cos(pop * Math.PI * 3.2) * Math.exp(-pop * 6.5);   // a soft elastic pop in
      h.el.style.transform = `translate3d(${h.x - half}px, ${h.y - half}px, 0) rotate(${h.r}deg) scale(${scale})`;
      if (h.y - half > window.innerHeight || h.x + half < 0 || h.x - half > window.innerWidth) {
        if (h.sink) d?.pressEnd(h.sink.id);
        h.el.remove();
        heads.splice(i, 1);
      }
    }
    raf = heads.length ? requestAnimationFrame(tick) : 0;
  };

  const drop = (x: number, y: number) => {
    ensure();
    if (!layer || heads.length >= MAX_ALIVE) return;
    if (next >= order.length) { order = shuffle(faces); next = 0; }
    const el = document.createElement("img");
    el.className = "ft-head";
    el.src = order[next++];
    el.alt = "";
    layer.append(el);
    heads.push({ el, x, y, vx: 0, vy: -P.hopUp, r: 0, vr: sign() * rand(120, 220), hits: 0, side: 1, born: performance.now() });
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    ensure();
    if (!from) { from = { x: e.clientX, y: e.clientY }; return; }
    const now = performance.now();
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > Math.max(160, window.innerWidth * 0.11) && now - lastDrop > MIN_GAP_MS) {
      drop(e.clientX, e.clientY);
      from = { x: e.clientX, y: e.clientY };
      lastDrop = now;
    }
  };
  const onLeave = () => { from = null; };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || (e.target as Element | null)?.closest?.("a, button")) return;
    drop(e.clientX, e.clientY);
  };
  zone.addEventListener("pointermove", onMove);
  zone.addEventListener("pointerleave", onLeave);
  zone.addEventListener("pointerdown", onDown);
  return () => {
    zone.removeEventListener("pointermove", onMove);
    zone.removeEventListener("pointerleave", onLeave);
    zone.removeEventListener("pointerdown", onDown);
    cancelAnimationFrame(raf);
    heads.splice(0).forEach((h) => h.el.remove());
    layer?.remove();
  };
}
