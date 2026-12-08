// Life in the four photos (owner, Dec 8: "make it more real"), drawn in code over the still photo: every photo breathes and pushes in
// slowly toward her eyes, and the last one (Approve) has rain running down the window and steam rising from the coffee. The owner
// compared versions per step (screen light, dust, creators as points, night to morning) and chose these (Dec 8).
// Particles are drawn on one canvas per photo, in the photo's own coordinates, so they stay on the mug and the window at any size.
import { sm } from "./ease";

type Pt = readonly [number, number];
/** the point each photo slowly pushes in toward (her eyes) */
const ORIGIN: Pt[] = [[0.75, 0.38], [0.76, 0.35], [0.76, 0.3], [0.76, 0.32]];

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; ph: number; age: number; life: number };

export type Life = {
  /** the photo box in CSS pixels (it can be larger than the screen: the photo covers it) */
  size: (w: number, h: number) => void;
  /** one frame: t is seconds of real time, local the step's own progress (0..1) */
  draw: (t: number, dt: number, local: number) => void;
};

/** canvas is only given for the photo that has particles (Approve) */
export function createLife(k: number, plate: HTMLElement, canvas: HTMLCanvasElement | null): Life {
  const ctx = canvas?.getContext("2d") ?? null;
  let W = 1, H = 1, dpr = 1;
  const streaks: P[] = [], drops: P[] = [], puffs: P[] = [];
  let puffClock = 0;

  const size = (w: number, h: number) => {
    W = w; H = h;
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // ---------- particles (Approve only) ----------
  const rain = (ctx: CanvasRenderingContext2D, dt: number) => {
    // the glass: right of the window's mullion, down to the sill
    const x0 = 0.938 * W, x1 = W, y1 = 0.58 * H;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, y1); ctx.clip();
    // the glass is the brightest thing in the photo, so rain reads as DARK marks on it: thin falling streaks, then drops that
    // sit on the glass (a dark rim, a bright point) and slide down in short runs with a wet trail
    ctx.globalCompositeOperation = "source-over";
    while (streaks.length < 60) streaks.push({ x: rnd(x0, x1 + 20), y: rnd(-y1, y1), vx: -50, vy: rnd(620, 900), r: rnd(12, 28), a: rnd(0.08, 0.18), ph: 0, age: 0, life: 0 });
    ctx.lineWidth = 1;
    for (const p of streaks) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > y1 + 30) { p.y = rnd(-80, -10); p.x = rnd(x0, x1 + 30); }
      const len = p.r, sx = p.vx / p.vy;
      ctx.strokeStyle = `rgba(20,20,20,${p.a.toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - sx * len, p.y - len); ctx.stroke();
    }
    while (drops.length < 22) drops.push({ x: rnd(x0 + 4, x1 - 2), y: rnd(0, y1), vx: 0, vy: 0, r: rnd(1.2, 2.8), a: rnd(0.35, 0.6), ph: rnd(0, TAU), age: rnd(0, 3), life: rnd(1.5, 4) });
    for (const d of drops) {
      d.age += dt;
      if (d.age > d.life) { d.vy = rnd(30, 90); d.age = 0; d.life = rnd(0.25, 0.7); }
      d.vy *= Math.pow(0.04, dt);           // friction: each run slows to a stop
      d.y += d.vy * dt;
      if (d.y > y1 + 6) { d.y = rnd(-4, y1 * 0.4); d.x = rnd(x0 + 4, x1 - 2); d.vy = 0; }
      const o = d.a;
      if (d.vy > 8) {
        ctx.strokeStyle = `rgba(30,30,30,${(o * 0.25).toFixed(3)})`;
        ctx.lineWidth = d.r * 0.7;
        ctx.beginPath(); ctx.moveTo(d.x, d.y - d.r); ctx.lineTo(d.x, d.y - d.r - Math.min(40, d.vy * 0.4)); ctx.stroke();
        ctx.lineWidth = 1;
      }
      ctx.fillStyle = `rgba(25,25,25,${(o * 0.45).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${(o * 0.9).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.38, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  const steam = (ctx: CanvasRenderingContext2D, t: number, dt: number) => {
    // soft puffs leave the rim of the mug, rise, sway, widen and thin out
    const mx = 0.777 * W, my = 0.762 * H, mw = 0.08 * W;
    puffClock += dt;
    while (puffClock > 0.09) {
      puffClock -= 0.09;
      if (puffs.length < 60) puffs.push({ x: mx + rnd(-0.3, 0.3) * mw, y: my, vx: rnd(-3, 3), vy: -rnd(16, 28), r: rnd(0.08, 0.14) * mw, a: rnd(0.07, 0.11), ph: rnd(0, TAU), age: 0, life: rnd(2.6, 4) });
    }
    ctx.globalCompositeOperation = "screen";
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.age += dt;
      if (p.age > p.life) { puffs.splice(i, 1); continue; }
      const q = p.age / p.life;
      p.x += (p.vx + Math.sin(t * 1.4 + p.ph + q * 4) * 9) * dt;
      p.y += p.vy * dt;
      const r = p.r * (1 + q * 2.6);
      const o = p.a * Math.sin(Math.PI * Math.min(1, q * 1.4)) * (1 - q);
      if (o < 0.002) continue;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(240,240,240,${o.toFixed(4)})`);
      g.addColorStop(1, "rgba(240,240,240,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
    }
  };

  // ---------- one frame ----------
  const draw = (t: number, dt: number, local: number) => {
    dt = Math.min(dt, 0.05);
    // the whole frame breathes, and pushes in a little across the step
    const [ox, oy] = ORIGIN[k];
    plate.style.transformOrigin = `${(ox * 100).toFixed(1)}% ${(oy * 100).toFixed(1)}%`;
    plate.style.transform = `scale(${(1 + 0.035 * sm(local) + 0.005 * Math.sin(t * 0.75)).toFixed(4)})`;
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    rain(ctx, dt);
    steam(ctx, t, dt);
  };

  return { size, draw };
}
