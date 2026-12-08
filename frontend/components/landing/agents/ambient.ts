// Life in the four photos (owner, Dec 8: "make it more real"). Everything here is drawn over the still photo in code: light that
// pools on her face and hands and answers the product moment beside it, rain on the window, steam from the coffee, dust in the
// screen's light, and a slow breath and push-in of the whole frame. No video, no paid calls.
//
// Light pools use mix-blend-mode: overlay, so black stays black and only what is already lit (her face, her hands) brightens: it
// reads as the screen's light changing, not as a grey cloud. Particles are drawn on one canvas per photo, in the photo's own
// coordinates (fractions of the photo), so they stay on the mug or the window at any screen size.
//
// Each step has a few versions to compare (the owner picks per step); VARIANTS lists them and DEFAULTS is the current choice.
import { clamp, seg } from "../journey/anim";
import { out, sm } from "./ease";

export type Variant = { id: string; name: string };
export const VARIANTS: Variant[][] = [
  [{ id: "light", name: "Screen light" }, { id: "dust", name: "Light and dust" }, { id: "still", name: "Breath only" }],
  [{ id: "phone", name: "Phone light" }, { id: "sync", name: "Phone and laptop" }, { id: "still", name: "Breath only" }],
  [{ id: "ideas", name: "Creators appear" }, { id: "screen", name: "Screen light" }, { id: "still", name: "Breath only" }],
  [{ id: "rain", name: "Rain and steam" }, { id: "dawn", name: "Night to morning" }, { id: "still", name: "Breath only" }],
];
export const TRANSITIONS: Variant[] = [
  { id: "focus", name: "Focus" },
  { id: "sweep", name: "Light sweep" },
  { id: "dolly", name: "Dolly" },
];
export type Picks = { scenes: string[]; transition: string };
export const DEFAULTS: Picks = { scenes: ["dust", "sync", "ideas", "dawn"], transition: "focus" };

type Pt = readonly [number, number];
/** light pools per photo: where, how big (a fraction of the photo's width) */
export const GLOWS: { at: Pt; r: number }[][] = [
  [{ at: [0.755, 0.4], r: 0.17 }, { at: [0.585, 0.85], r: 0.14 }],   // her face, her hands on the keys
  [{ at: [0.765, 0.37], r: 0.15 }, { at: [0.65, 0.55], r: 0.09 }],   // her face, the phone in her hand
  [{ at: [0.76, 0.33], r: 0.17 }, { at: [0.6, 0.9], r: 0.12 }],      // her face, her hand by the keys
  [{ at: [0.76, 0.33], r: 0.16 }, { at: [0.97, 0.3], r: 0.12 }],     // her face, the window
];
/** the point each photo slowly pushes in toward (her eyes) */
export const ORIGIN: Pt[] = [[0.75, 0.38], [0.76, 0.35], [0.76, 0.3], [0.76, 0.32]];

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** a small, smooth wobble from time (no randomness per frame, so it never shimmers) */
const wob = (t: number, k: number) => Math.sin(t * 1.7 + k) * 0.5 + Math.sin(t * 2.9 + k * 2.1) * 0.3 + Math.sin(t * 5.3 + k * 0.7) * 0.2;
/** a quick rise and a slower fall after f passes `at` */
const blip = (f: number, at: number, w = 0.04) => { const x = (f - at) / w; return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * Math.sqrt(x)); };

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; ph: number; age: number; life: number };

export type Life = {
  /** the photo box in CSS pixels (it can be larger than the screen: the photo covers it) */
  size: (w: number, h: number) => void;
  /** one frame: t is seconds of real time, f the step's moment progress (0..1), local the step's own progress (0..1) */
  draw: (t: number, dt: number, f: number, local: number, variant: string) => void;
};

export function createLife(k: number, plate: HTMLElement, canvas: HTMLCanvasElement, glows: HTMLElement[]): Life {
  const ctx = canvas.getContext("2d")!;
  let W = 1, H = 1, dpr = 1;
  const motes: P[] = [], streaks: P[] = [], drops: P[] = [], puffs: P[] = [];
  let puffClock = 0;

  // the creators (step 3): three bright points among faint ones, in the dark where her eyes go (up and to her right, our left)
  const STARS: Pt[] = [[0.585, 0.17], [0.63, 0.29], [0.545, 0.33], [0.6, 0.1], [0.66, 0.16], [0.52, 0.22], [0.57, 0.42], [0.65, 0.4], [0.51, 0.12]];
  const LINKS: [number, number][] = [[0, 1], [1, 2], [2, 0], [0, 3], [1, 4], [2, 5], [2, 6], [1, 7], [5, 8]];

  const size = (w: number, h: number) => {
    W = w; H = h;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const setGlow = (i: number, o: number) => { if (glows[i]) glows[i].style.opacity = clamp(o).toFixed(3); };

  // ---------- particles ----------
  const dust = (t: number, dt: number, amount: number) => {
    // a beam from the laptop screen to her face; motes drift in it and only show where the light is
    const ax = 0.47 * W, ay = 0.74 * H, bx = 0.75 * W, by = 0.42 * H;
    while (motes.length < 46) motes.push({ x: rnd(0.44, 0.8) * W, y: rnd(0.3, 0.85) * H, vx: rnd(-4, 4), vy: rnd(-5, 2), r: rnd(0.5, 1.5), a: rnd(0.25, 0.7), ph: rnd(0, TAU), age: 0, life: 0 });
    ctx.globalCompositeOperation = "lighter";
    for (const m of motes) {
      m.vx += Math.sin(t * 0.7 + m.ph) * 0.4 * dt;
      m.vy += Math.cos(t * 0.5 + m.ph) * 0.3 * dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x < 0.42 * W || m.x > 0.82 * W || m.y < 0.26 * H || m.y > 0.88 * H) { m.x = rnd(0.46, 0.78) * W; m.y = rnd(0.32, 0.84) * H; }
      // distance to the beam
      const px = bx - ax, py = by - ay, u = clamp(((m.x - ax) * px + (m.y - ay) * py) / (px * px + py * py));
      const dx = m.x - (ax + u * px), dy = m.y - (ay + u * py);
      const beam = Math.exp(-(dx * dx + dy * dy) / (2 * (0.07 * W) ** 2));
      const tw = 0.55 + 0.45 * Math.sin(t * 1.3 + m.ph);
      const o = amount * m.a * beam * tw;
      if (o < 0.01) continue;
      ctx.fillStyle = `rgba(235,238,245,${o.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
    }
  };

  const rain = (t: number, dt: number, amount: number) => {
    // the glass: right of the window's mullion, down to the sill
    const x0 = 0.938 * W, x1 = W, y1 = 0.58 * H;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, y1); ctx.clip();
    ctx.globalCompositeOperation = "lighter";
    // the glass is the brightest thing in the photo, so rain reads as DARK marks on it: thin falling streaks, then drops that
    // sit on the glass (a dark rim, a bright point) and slide down in short runs with a wet trail
    ctx.globalCompositeOperation = "source-over";
    while (streaks.length < 60) streaks.push({ x: rnd(x0, x1 + 20), y: rnd(-y1, y1), vx: -50, vy: rnd(620, 900), r: rnd(12, 28), a: rnd(0.08, 0.18), ph: 0, age: 0, life: 0 });
    ctx.lineWidth = 1;
    for (const p of streaks) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > y1 + 30) { p.y = rnd(-80, -10); p.x = rnd(x0, x1 + 30); }
      const len = p.r, sx = p.vx / p.vy;
      ctx.strokeStyle = `rgba(20,20,20,${(p.a * amount).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - sx * len, p.y - len); ctx.stroke();
    }
    while (drops.length < 22) drops.push({ x: rnd(x0 + 4, x1 - 2), y: rnd(0, y1), vx: 0, vy: 0, r: rnd(1.2, 2.8), a: rnd(0.35, 0.6), ph: rnd(0, TAU), age: rnd(0, 3), life: rnd(1.5, 4) });
    for (const d of drops) {
      d.age += dt;
      if (d.age > d.life) { d.vy = rnd(30, 90); d.age = 0; d.life = rnd(0.25, 0.7); }
      d.vy *= Math.pow(0.04, dt);           // friction: each run slows to a stop
      d.y += d.vy * dt;
      if (d.y > y1 + 6) { d.y = rnd(-4, y1 * 0.4); d.x = rnd(x0 + 4, x1 - 2); d.vy = 0; }
      const o = d.a * amount;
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

  const steam = (t: number, dt: number, amount: number) => {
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
      const o = p.a * amount * Math.sin(Math.PI * Math.min(1, q * 1.4)) * (1 - q);
      if (o < 0.002) continue;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(240,240,240,${o.toFixed(4)})`);
      g.addColorStop(1, "rgba(240,240,240,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
    }
  };

  const creators = (t: number, f: number) => {
    // faint points gather while she types; lines join them as the search runs; three brighten as the three creators arrive
    const gather = out(seg(f, 0.05, 0.4));
    const link = seg(f, 0.4, 0.82);
    ctx.globalCompositeOperation = "lighter";
    LINKS.forEach(([a, b], i) => {
      const d = clamp(link * LINKS.length - i);
      if (d <= 0) return;
      const [ax, ay] = STARS[a], [bx, by] = STARS[b];
      ctx.strokeStyle = `rgba(241,238,230,${(0.16 * d).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(ax * W, ay * H); ctx.lineTo((ax + (bx - ax) * d) * W, (ay + (by - ay) * d) * H); ctx.stroke();
    });
    STARS.forEach(([x, y], i) => {
      const main = i < 3;
      const on = clamp(gather * STARS.length - i * 0.6);
      const hit = main ? out(seg(f, 0.48 + i * 0.09, 0.58 + i * 0.09)) : 0;
      const tw = 0.75 + 0.25 * Math.sin(t * 1.6 + i * 1.9);
      const o = on * (main ? 0.35 + 0.6 * hit : 0.3) * tw;
      if (o < 0.01) return;
      const r = main ? 1.6 + 1.6 * hit : 1.1;
      if (main && hit > 0) {
        const g = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, 18);
        g.addColorStop(0, `rgba(241,238,230,${(0.22 * hit * tw).toFixed(3)})`);
        g.addColorStop(1, "rgba(241,238,230,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x * W, y * H, 18, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = `rgba(241,238,230,${o.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, TAU); ctx.fill();
    });
  };

  const laptopSync = (f: number) => {
    // the closed laptop on the sofa: at every switch of app, a light runs along its front edge (same account, same drafts)
    const ax = 0.214 * W, ay = 0.857 * H, bx = 0.39 * W, by = 0.915 * H;
    ctx.globalCompositeOperation = "lighter";
    [0.2, 0.36, 0.52, 0.68].forEach((a) => {
      const q = seg(f, a, a + 0.1);
      if (q <= 0 || q >= 1) return;
      const x = ax + (bx - ax) * q, y = ay + (by - ay) * q, o = Math.sin(Math.PI * q) * 0.55;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 0.03 * W);
      g.addColorStop(0, `rgba(255,255,255,${o.toFixed(3)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 0.03 * W, 0, TAU); ctx.fill();
    });
  };

  // ---------- one frame ----------
  const draw = (t: number, dt: number, f: number, local: number, v: string) => {
    dt = Math.min(dt, 0.05);
    // the whole frame breathes, and pushes in a little across the step
    const [ox, oy] = ORIGIN[k];
    plate.style.transformOrigin = `${(ox * 100).toFixed(1)}% ${(oy * 100).toFixed(1)}%`;
    plate.style.transform = `scale(${(1 + 0.035 * sm(local) + 0.005 * Math.sin(t * 0.75)).toFixed(4)})`;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    let face = 0, two = 0, bright = 1;

    if (k === 0) {
      // every key of the sign-in code is a little change of the screen's light; once connected the screen stays brighter
      let keys = 0;
      for (let i = 0; i < 8; i++) keys += blip(f, 0.1 + i * 0.035, 0.05) * 0.18;
      const lit = sm(seg(f, 0.72, 0.8));
      face = 0.45 + keys + 0.25 * lit + 0.04 * wob(t, 1);
      two = 0.5 + keys * 1.4 + 0.2 * lit + 0.05 * wob(t * 1.3, 2);
      if (v === "dust") dust(t, dt, 1);
    } else if (k === 1) {
      // the phone's light changes with each app; a short dip as the screen switches
      const at = [0.2, 0.36, 0.52, 0.68], lv = [0.55, 0.68, 0.5, 0.64, 0.58];
      let idx = 0, dip = 0;
      at.forEach((a, i) => { if (f > a) idx = i + 1; dip = Math.max(dip, blip(f, a - 0.02, 0.08)); });
      face = lv[idx] * (1 - 0.45 * dip) + 0.04 * wob(t, 3);
      two = (lv[idx] + 0.15) * (1 - 0.5 * dip) + 0.05 * wob(t * 1.2, 4);
      if (v === "sync") laptopSync(f);
    } else if (k === 2) {
      // the screen flickers while the search runs, then settles brighter
      const run = seg(f, 0.4, 0.83) > 0 && f < 0.83 ? 1 : 0;
      const done = sm(seg(f, 0.83, 0.9));
      face = 0.42 + run * 0.12 * wob(t * 3.5, 5) + 0.2 * done;
      two = 0.4 + run * 0.15 * wob(t * 4, 6) + 0.15 * done;
      if (v === "ideas") creators(t, f);
    } else {
      // first light: rain on the glass, steam from the coffee; "night to morning" also brings the daylight up with the clock
      const morning = v === "dawn" ? sm(seg(f, 0.1, 0.84)) : 1;
      bright = v === "dawn" ? 0.5 + 0.5 * morning : 1;
      face = (v === "dawn" ? 0.2 + 0.45 * morning : 0.4) + 0.02 * wob(t * 0.5, 7);
      two = (v === "dawn" ? 0.15 + 0.6 * morning : 0.45) + 0.03 * wob(t * 0.4, 8);
      if (v !== "still") { rain(t, dt, v === "dawn" ? 1 - 0.4 * morning : 1); steam(t, dt, 1); }
    }

    if (v === "still") { face = 0; two = 0; }
    setGlow(0, face);
    setGlow(1, two);
    plate.style.filter = bright < 0.999 ? `brightness(${bright.toFixed(3)})` : "none";
  };

  return { size, draw };
}
