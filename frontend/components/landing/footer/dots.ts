// The footer's dot wordmark (owner, Dec 21; reference: 108.supply's footer). "ReachAI" is set in Satoshi on a hidden canvas, sampled
// on a square grid, and every grid point inside a letter becomes a dot drawn on one canvas. Each dot sits on a spring to its home point.
//
// What moves it (all eased springs, so nothing snaps):
//   magnet   the cursor gently pulls the dots near it toward itself (a lagging follow point, so the pull trails the hand) and they
//            brighten; over a link or button the pull flips into a push, so the dots make room under the pointer
//   charge   press and hold on the footer (not on a link): the pull grows wider and stronger over HOLD ms, then the dots start to
//            tremble; let go and a burst throws them outward, strength set by how long you held
//   ripple   a tap on a touch screen sends one ring through the dots
//   dent     press()/pressEnd() push a dip into the dots at a point (unused since the falling faces were removed; kept for later)
// The loop runs only while something is moving and the wordmark is on screen. Reduced motion: drawn once, nothing moves.

const BRAND_FONT = '500 100px "Satoshi", "Helvetica Neue", sans-serif';
const TRACKING = -0.055;          // em, the same tight tracking as the titles
const HOLD = 1400;                // ms to fully charge
const SHAKE = 1600;               // ms after full charge for the tremble to reach full strength
const PULL = 0.5;                 // how much of the magnet works before any charge (0..1)
const DENT_R = 12;                // dent radius, in dot spacings
const RING_MS = 1400, BURST_MS = 1400, AFTER_DENT_MS = 2000;
// springs (per frame at 60 fps): free, while pressed by a head, and just after a head leaves
const K = 0.08, DAMP = 0.78, HOLD_K = 0.22, HOLD_DAMP = 0.74, AFTER_K = 0.14, AFTER_DAMP = 0.79;

export type DotsColors = { base: string; lit: string; accent: string };
export type DotsHandle = {
  hit(x: number, y: number, r: number): boolean;            // is any dot under this viewport point (± r px across)?
  normal(x: number, y: number): { x: number; y: number };   // outward surface direction at a viewport point
  press(x: number, y: number): number;                       // start a dent at a viewport point; returns its id
  pressSet(id: number, depth: number): void;
  pressEnd(id: number): void;
  dispose(): void;
};

type RGBA = [number, number, number, number];
function rgba(css: string): RGBA {
  const c = document.createElement("canvas").getContext("2d")!;
  c.fillStyle = css;
  const v = String(c.fillStyle);
  if (v.startsWith("#")) return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1];
  const n = v.match(/[\d.]+/g)!.map(Number);
  return [n[0], n[1], n[2], n[3] ?? 1];
}
const ss = (t: number) => t * t * (3 - 2 * t);

export function createDots(box: HTMLElement, canvas: HTMLCanvasElement, area: HTMLElement, colors: DotsColors, word: string): DotsHandle {
  const ctx = canvas.getContext("2d")!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, N = 8, R = 2, PAD = 0, DPR = 1, cols = 0;
  // per dot, stride 7: home x, home y, offset x, offset y, velocity x, velocity y, glow 0..1
  let d = new Float32Array(0);
  let pressGlow = new Float32Array(0);     // 1 while a head presses the dot, fading after
  let grid = new Uint8Array(0);            // which grid cells hold a dot (for the heads' hit test)
  let base: RGBA = [255, 255, 255, 0.14], lit: RGBA = [255, 255, 255, 1], accent: RGBA = [255, 255, 255, 1];

  const ptr = { x: -9999, y: -9999, on: false, vx: 0, vy: 0 };
  const lag = { x: -9999, y: -9999 };
  let overLink = false;
  let holdT = 0, charge = 0;
  type Wave = { x: number; y: number; t: number; s: number; kind: "burst" | "ring"; dur: number };
  const waves: Wave[] = [];
  const presses = new Map<number, { x: number; y: number; depth: number }>();
  const released: { x: number; y: number; t: number }[] = [];
  let pressId = 0;
  let running = false, visible = false, dead = false;

  function layout() {
    W = box.getBoundingClientRect().width;
    if (W <= 0) return;
    N = W < 768 ? Math.max(3.4, W / 100) : Math.max(5, W / 150);
    R = N * 0.24;
    PAD = Math.ceil(N * 7);                // room for dots pushed past the letters' edge
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    // set the word so its ink spans the box exactly
    const m = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    m.font = BRAND_FONT;
    (m as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${TRACKING * 100}px`;
    const t = m.measureText(word);
    const inkW = t.actualBoundingBoxLeft + t.actualBoundingBoxRight, inkH = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent;
    const k = W / inkW;
    H = Math.ceil(inkH * k);
    const off = document.createElement("canvas");
    off.width = Math.ceil(W); off.height = H;
    const o = off.getContext("2d", { willReadFrequently: true })!;
    o.font = BRAND_FONT;
    (o as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${TRACKING * 100}px`;
    o.setTransform(k, 0, 0, k, 0, 0);
    o.fillStyle = "#000";
    o.fillText(word, t.actualBoundingBoxLeft, t.actualBoundingBoxAscent);
    const px = o.getImageData(0, 0, off.width, off.height).data;
    const pts: number[] = [];
    for (let y = N / 2; y < H; y += N) for (let x = N / 2; x < W; x += N) {
      if (px[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] > 128) pts.push(x + PAD, y + PAD, 0, 0, 0, 0, 0);
    }
    d = new Float32Array(pts);
    pressGlow = new Float32Array(pts.length / 7);
    cols = Math.ceil((W + PAD * 2) / N) + 1;
    grid = new Uint8Array(cols * (Math.ceil((H + PAD * 2) / N) + 1));
    for (let i = 0; i < d.length; i += 7) grid[Math.floor(d[i + 1] / N) * cols + Math.floor(d[i] / N)] = 1;
    box.style.height = `${H}px`;
    canvas.width = Math.round((W + PAD * 2) * DPR);
    canvas.height = Math.round((H + PAD * 2) * DPR);
    canvas.style.width = `${W + PAD * 2}px`;
    canvas.style.height = `${H + PAD * 2}px`;
    canvas.style.left = canvas.style.top = `${-PAD}px`;   // absolute in the box (a negative margin would collapse into it)
    base = rgba(colors.base); lit = rgba(colors.lit); accent = rgba(colors.accent);
    draw();
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W + PAD * 2, H + PAD * 2);
    // resting dots in one path, one colour; moving or lit dots one by one
    ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${base[3]})`;
    ctx.beginPath();
    for (let i = 0; i < d.length; i += 7) {
      if (d[i + 6] > 0.01 || pressGlow[i / 7] > 0.01) continue;
      const x = d[i] + d[i + 2], y = d[i + 1] + d[i + 3];
      ctx.moveTo(x + R, y);
      ctx.arc(x, y, R, 0, Math.PI * 2);
    }
    ctx.fill();
    for (let i = 0; i < d.length; i += 7) {
      const g = d[i + 6], p = pressGlow[i / 7];
      if (g <= 0.01 && p <= 0.01) continue;
      const top = p > 0 ? lit.map((v, j) => v + (accent[j] - v) * p) : lit;
      const c = base.map((v, j) => v + (top[j] - v) * Math.max(g, p));
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3]})`;
      ctx.beginPath();
      ctx.arc(d[i] + d[i + 2], d[i + 1] + d[i + 3], R, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    if (dead) return;
    const now = performance.now();
    const reach = Math.max(130, W * 0.125), force = N * 3.4;
    ptr.vx *= 0.9; ptr.vy *= 0.9;
    lag.x += (ptr.x - lag.x) * 0.12; lag.y += (ptr.y - lag.y) * 0.12;
    const hold = holdT ? Math.min(1, (now - holdT) / HOLD) : 0;
    const s = ss(hold);
    charge = holdT ? Math.max(charge, s) : charge * 0.985;
    if (charge < 0.01) charge = 0;
    const shake = holdT ? Math.min(1, Math.max(0, (now - holdT - HOLD) / SHAKE)) : 0;
    const jitter = shake > 0 ? N * (0.25 + 1.1 * shake * shake) : 0;
    const radius = reach * (1 + s * 0.9);
    for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].t > waves[i].dur) waves.splice(i, 1);
    for (let i = released.length - 1; i >= 0; i--) if (now - released[i].t > AFTER_DENT_MS) released.splice(i, 1);
    const dentR = DENT_R * N, ringW = N * 7;
    let moving = waves.length > 0 || holdT > 0 || charge > 0 || presses.size > 0 || released.length > 0;

    for (let i = 0; i < d.length; i += 7) {
      const dx = d[i] - lag.x, dy = d[i + 1] - lag.y, dist = Math.hypot(dx, dy);
      let tx = 0, ty = 0, glow = 0;
      if (ptr.on && dist < radius) {
        const f = ss(1 - dist / radius), ux = dx / (dist || 1), uy = dy / (dist || 1);
        if (overLink && !holdT) {
          // push: make room under the pointer
          tx = ux * force * f; ty = uy * force * f; glow = f;
        } else {
          // magnet: pull toward the pointer, wider and stronger while charging, trembling once full
          const amt = Math.min(dist * (0.6 + s * 0.3), N * 2.6 * (1 + s * 2.4)) * f * (PULL + (1 - PULL) * s);
          tx = -ux * amt; ty = -uy * amt; glow = Math.min(1, f * (0.9 + s));
          if (jitter) { tx += (Math.random() - 0.5) * 2 * jitter * f; ty += (Math.random() - 0.5) * 2 * jitter * f; }
        }
      }
      for (const w of waves) {
        const age = now - w.t;
        if (age < 0) continue;
        const a = age / w.dur, fade = (1 - a) * (1 - a);
        const wx = d[i] - w.x, wy = d[i + 1] - w.y, wd = Math.hypot(wx, wy), ux = wx / (wd || 1), uy = wy / (wd || 1);
        if (w.kind === "burst") {
          const r = reach * (1.2 + 1.6 * w.s);
          if (wd < r) {
            const f = ss(1 - wd / r) * fade, amt = force * (1.4 + 4 * w.s) * f;
            tx += ux * amt; ty += uy * amt; glow = Math.max(glow, f);
          }
        } else {
          const front = (1 - (1 - a) * (1 - a)) * Math.max(W * 0.45, 320), off = Math.abs(wd - front);
          if (off < ringW) {
            const f = ss(1 - off / ringW) * fade;
            tx += ux * force * 1.4 * f; ty += uy * force * 1.4 * f; glow = Math.max(glow, f);
          }
        }
      }
      let held = false, after = false;
      for (const p of presses.values()) {
        const px = d[i] - p.x, py = d[i + 1] - p.y, pd = Math.hypot(px, py);
        if (pd < dentR) {
          const f = ss(1 - pd / dentR), depth = p.depth * f;
          tx += (px / (pd || 1)) * depth * 0.3; ty += depth;
          glow = Math.max(glow, Math.min(1, (f * p.depth) / (N * 1.5)));
          held = true;
        }
      }
      if (!held) for (const r of released) if (Math.hypot(d[i] - r.x, d[i + 1] - r.y) < dentR) { after = true; break; }
      const j = i / 7;
      if (held) pressGlow[j] = 1;
      else if (pressGlow[j]) { pressGlow[j] = pressGlow[j] < 0.02 ? 0 : pressGlow[j] * 0.9; if (pressGlow[j]) moving = true; }
      const k = held ? HOLD_K : after ? AFTER_K : K, damp = held ? HOLD_DAMP : after ? AFTER_DAMP : DAMP;
      d[i + 4] = (d[i + 4] + (tx - d[i + 2]) * k) * damp;
      d[i + 5] = (d[i + 5] + (ty - d[i + 3]) * k) * damp;
      d[i + 2] += d[i + 4];
      d[i + 3] += d[i + 5];
      d[i + 6] += (glow - d[i + 6]) * (glow > d[i + 6] ? 0.3 : 0.035);
      if (Math.abs(d[i + 4]) > 0.01 || Math.abs(d[i + 5]) > 0.01 || Math.abs(glow - d[i + 6]) > 0.005 || Math.abs(d[i + 2] - tx) > 0.05) moving = true;
    }
    if (Math.hypot(ptr.x - lag.x, ptr.y - lag.y) > 0.5) moving = true;
    draw();
    if ((moving || ptr.on) && visible) requestAnimationFrame(step);
    else running = false;
  }
  const kick = () => { if (!running && visible && !still && !dead) { running = true; requestAnimationFrame(step); } };

  // pointer, in the canvas's own coordinates
  const local = (cx: number, cy: number) => { const r = canvas.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top }; };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch" && !holdT) return;
    const p = local(e.clientX, e.clientY);
    if (ptr.on) {
      ptr.vx += (Math.max(-30, Math.min(30, p.x - ptr.x)) / 10 - ptr.vx) * 0.5;
      ptr.vy += (Math.max(-30, Math.min(30, p.y - ptr.y)) / 10 - ptr.vy) * 0.5;
    } else { lag.x = p.x; lag.y = p.y; }
    ptr.x = p.x; ptr.y = p.y; ptr.on = true;
    kick();
  };
  const onOver = (e: PointerEvent) => {
    const l = !!(e.target as Element | null)?.closest?.("a, button, input");
    if (l !== overLink) { overLink = l; kick(); }
  };
  const onDown = (e: PointerEvent) => {
    if ((e.pointerType === "mouse" && e.button !== 0) || (e.target as Element | null)?.closest?.("a, button, input, label")) return;
    holdT = performance.now();
    if (e.pointerType === "mouse") e.preventDefault();   // no text selection while charging
    else { const p = local(e.clientX, e.clientY); ptr.x = lag.x = p.x; ptr.y = lag.y = p.y; ptr.on = true; }
    kick();
  };
  const onUp = (e: PointerEvent) => {
    if (!holdT) return;
    const now = performance.now(), held = now - holdT;
    const s = Math.max(0.2, Math.min(1, held / HOLD)) + 0.6 * Math.min(1, Math.max(0, (held - HOLD) / SHAKE));
    holdT = 0;
    if (e.pointerType !== "mouse" && held < 200) waves.push({ x: lag.x, y: lag.y, t: now, s: 1, kind: "ring", dur: RING_MS });   // a tap
    else waves.push({ x: lag.x, y: lag.y, t: now, s, kind: "burst", dur: BURST_MS });
    if (e.pointerType !== "mouse") ptr.on = false;
    kick();
  };
  const onCancel = (e: PointerEvent) => { holdT = 0; if (e.pointerType !== "mouse") ptr.on = false; kick(); };
  const onLeave = () => { ptr.on = false; kick(); };
  const onBlur = () => { holdT = 0; };
  if (!still) {
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerover", onOver);
    area.addEventListener("pointerdown", onDown);
    area.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("blur", onBlur);
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
  io.observe(box);
  let rt = 0;
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = window.setTimeout(layout, 120); });
  ro.observe(box);
  layout();
  document.fonts?.load(BRAND_FONT).then(() => !dead && layout()).catch(() => {});

  return {
    hit(x, y, r) {
      if (!visible || !cols) return false;
      const p = local(x, y), row = Math.floor(p.y / N);
      if (row < 0 || row * cols >= grid.length) return false;
      for (let c = Math.floor((p.x - r) / N); c <= Math.floor((p.x + r) / N); c++) if (c >= 0 && c < cols && grid[row * cols + c]) return true;
      return false;
    },
    normal(x, y) {
      const p = local(x, y), reach = N * 5;
      let sx = 0, sy = 0, n = 0;
      for (let r = Math.floor((p.y - reach) / N); r <= Math.floor((p.y + reach) / N); r++) {
        if (r < 0 || r * cols >= grid.length) continue;
        for (let c = Math.floor((p.x - reach) / N); c <= Math.floor((p.x + reach) / N); c++) {
          if (c < 0 || c >= cols || !grid[r * cols + c]) continue;
          const vx = (c + 0.5) * N - p.x, vy = (r + 0.5) * N - p.y;
          if (vx * vx + vy * vy <= reach * reach) { sx += vx; sy += vy; n++; }
        }
      }
      const l = Math.hypot(sx, sy);
      return n && l > 0.01 ? { x: -sx / l, y: -sy / l } : { x: 0, y: -1 };
    },
    press(x, y) {
      const id = ++pressId;
      if (!still) { const p = local(x, y); presses.set(id, { x: p.x, y: p.y, depth: 0 }); }
      kick();
      return id;
    },
    pressSet(id, depth) { const p = presses.get(id); if (p) p.depth = depth; },
    pressEnd(id) {
      const p = presses.get(id);
      if (!p) return;
      presses.delete(id);
      released.push({ x: p.x, y: p.y, t: performance.now() });
      kick();
    },
    dispose() {
      dead = true;
      io.disconnect(); ro.disconnect(); clearTimeout(rt);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerover", onOver);
      area.removeEventListener("pointerdown", onDown);
      area.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("blur", onBlur);
    },
  };
}
