// Small pure helpers for the journey. Every frame of the section is a pure function of scroll progress, so these
// only compute numbers and write styles. Easing language: ease-out-quint (the site's one curve) and a sine for glides.

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** 0..1 position of x between a and b */
export const seg = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = X(t) - x;
      if (Math.abs(e) < 1e-5) break;
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    if (t < 0 || t > 1) {
      let lo = 0, hi = 1;
      t = x;
      for (let i = 0; i < 20; i++) {
        if (X(t) < x) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return Y(t);
  };
}

/** ease-out-quint, cubic-bezier(.22, 1, .36, 1) */
export const eq = bezier(0.22, 1, 0.36, 1);
/** gentle in-out, used for the glides between stops (never a snap) */
export const sine = (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;

type Cached = HTMLElement | SVGElement;
type Memo = Cached & { _k?: string; _n?: number; _s?: string; _v?: string };

/** opacity + translate + scale in one write; skips the write when nothing changed */
export function put(el: Cached | null | undefined, o: number, x = 0, y = 0, s = 1) {
  if (!el) return;
  const e = el as Memo;
  const k = `${(+o).toFixed(3)}|${x.toFixed(1)}|${y.toFixed(1)}|${s.toFixed(3)}`;
  if (e._k === k) return;
  e._k = k;
  (e as HTMLElement).style.opacity = String(o);
  (e as HTMLElement).style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`;
}

/** typing: show the first part of `str`, as a function of t (0..1) */
export function typeInto(el: Cached | null | undefined, str: string, t: number) {
  if (!el) return;
  const e = el as Memo;
  const n = Math.round(str.length * clamp(t));
  if (e._n === n) return;
  e._n = n;
  el.textContent = str.slice(0, n);
}

export function setText(el: Cached | null | undefined, s: string | number) {
  if (!el) return;
  const e = el as Memo;
  const v = String(s);
  if (e._s === v) return;
  e._s = v;
  el.textContent = v;
}

export function vis(el: Cached | null | undefined, on: boolean) {
  if (!el) return;
  const e = el as Memo;
  // "inherit", not "visible": a child that is "on" must still hide with a hidden beat around it
  const v = on ? "inherit" : "hidden";
  if (e._v === v) return;
  e._v = v;
  (e as HTMLElement).style.visibility = v;
}

export const fmtN = (v: number) => Math.round(v).toLocaleString("en-US");

/** position of el inside root, in unscaled layout pixels (offset chain, so it ignores transforms) */
export function relPos(el: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== root) {
    x += e.offsetLeft;
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** clip-path wipe from the left, t 0..1 (handwriting appears this way) */
export function wipe(el: Cached | null | undefined, t: number) {
  if (!el) return;
  const e = el as Memo;
  const k = (100 * (1 - clamp(t))).toFixed(1);
  if (e._s === k) return;
  e._s = k;
  (e as HTMLElement).style.clipPath = t >= 1 ? "none" : `inset(-4px ${k}% -4px -2px)`;
}

/** typing across several spans in order: one total t (0..1) spread by length */
export function typeSegs(els: Array<Cached | null | undefined>, strs: readonly string[], t: number) {
  const total = strs.reduce((n, s) => n + s.length, 0);
  let left = Math.round(total * clamp(t));
  els.forEach((el, i) => {
    const n = Math.min(strs[i].length, Math.max(0, left));
    left -= strs[i].length;
    typeInto(el, strs[i], n / Math.max(1, strs[i].length));
  });
}

/** cached data-r lookups for one beat root: one() and all() never throw, so a frame never breaks */
type Refs = { one: (n: string) => HTMLElement; all: (n: string) => HTMLElement[]; sub: (el: ParentNode, sel: string) => HTMLElement };
const REFS = new WeakMap<HTMLElement, Refs>();
export function refs(root: HTMLElement): Refs {
  let r = REFS.get(root);
  if (r) return r;
  const ones = new Map<string, HTMLElement>();
  const alls = new Map<string, HTMLElement[]>();
  r = {
    one: (n) => {
      let e = ones.get(n);
      if (!e) {
        e = root.querySelector<HTMLElement>(`[data-r="${n}"]`) ?? document.createElement("div");
        ones.set(n, e);
      }
      return e;
    },
    all: (n) => {
      let e = alls.get(n);
      if (!e) {
        e = Array.from(root.querySelectorAll<HTMLElement>(`[data-r="${n}"]`));
        alls.set(n, e);
      }
      return e;
    },
    sub: (el, sel) => el.querySelector<HTMLElement>(sel) ?? document.createElement("div"),
  };
  REFS.set(root, r);
  return r;
}

/** the fingertip inside the 32px hand icon */
export const HAND_TIP = [14, 2] as const;

/** quadratic curve for the hand: from (sx, sy) to the middle of `btn` (inside the card wrapper, unscaled px) */
export function cursorPath(btn: HTMLElement, wrap: HTMLElement, t: number, sx: number, sy: number) {
  const b = relPos(btn, wrap);
  const ex = b.x + b.w * 0.5 + 60, ey = b.y + b.h * 0.5;
  const C = { x: ex + 100, y: ey + 40 };
  const u = 1 - t;
  return { x: u * u * sx + 2 * u * t * C.x + t * t * ex, y: u * u * sy + 2 * u * t * C.y + t * t * ey, ex, ey, b };
}

export function placeCursor(cur: HTMLElement, x: number, y: number, o: number, scale: number, t: number) {
  cur.style.opacity = o.toFixed(3);
  cur.style.transform = `translate3d(${(x - HAND_TIP[0] + Math.sin(t * 1.7) * 1.2).toFixed(1)}px,${(y - HAND_TIP[1] + Math.cos(t * 2.1) * 1.2).toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
}

/** ripple under a click: scale + fade, t 0..1 */
export function ripple(el: HTMLElement, t: number) {
  put(el, t > 0 && t < 1 ? 0.5 * (1 - t) : 0, 0, 0, t > 0 ? 0.15 + t * 1.5 : 0.15);
}

export function setLeftTop(el: HTMLElement, x: number, y: number) {
  const xs = `${x.toFixed(1)}px`, ys = `${y.toFixed(1)}px`;
  if (el.style.left !== xs) el.style.left = xs;
  if (el.style.top !== ys) el.style.top = ys;
}
