// The four card scenes of the journey. Each scene is a pure function of the beat's local progress m (0..1), plus
// t (seconds) for the tiny ambient sway of the hand cursor. Elements are found once per beat root through their
// data-r attributes (see JourneyWorld.tsx) and cached in a WeakMap. Only transform, opacity, visibility, textContent
// and stroke-dashoffset are written (plus the ripple's left/top, which only change when the layout does).
import { TYPED } from "./content";
import { clamp, eq, fmtN, lerp, put, relPos, seg, setText, sine, typeInto, vis } from "./anim";

type Scene = (root: HTMLElement, m: number, t: number) => void;

const CARD_W = 460;

// ---- lookups -------------------------------------------------------------------------------------------------

/** one element by data-r; a detached stand-in if the markup lacks it, so a frame never throws */
function one(root: ParentNode, name: string): HTMLElement {
  return root.querySelector<HTMLElement>(`[data-r="${name}"]`) ?? document.createElement("div");
}
function all(root: ParentNode, name: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-r="${name}"]`));
}
function svgOne(root: ParentNode, name: string): SVGElement {
  return root.querySelector<SVGElement>(`[data-r="${name}"]`) ?? document.createElementNS("http://www.w3.org/2000/svg", "path");
}
function svgAll(root: ParentNode, name: string): SVGElement[] {
  return Array.from(root.querySelectorAll<SVGElement>(`[data-r="${name}"]`));
}
function sub(el: ParentNode, sel: string): HTMLElement {
  return el.querySelector<HTMLElement>(sel) ?? document.createElement("div");
}

type Geo = { wrap: HTMLElement; W: number; H: number };
function geo(root: HTMLElement): Geo {
  const wrap = one(root, "wrap");
  const card = root.querySelector<HTMLElement>(".jn-card");
  return { wrap, W: CARD_W, H: card ? card.offsetHeight : 0 };
}

type S1 = {
  g: Geo; a: HTMLElement; b: HTMLElement; url: HTMLElement; c1: HTMLElement; chip: HTMLElement; l1: HTMLElement; l2: HTMLElement;
  bud: HTMLElement; c2: HTMLElement; btn: HTMLElement; rip: HTMLElement; n1: HTMLElement; n2: HTMLElement; rows: HTMLElement[];
  bars: HTMLElement[]; scs: HTMLElement[]; note: HTMLElement; strip: HTMLElement; av1: HTMLElement; av2: HTMLElement;
  th: HTMLElement; thumb: HTMLElement; bub: HTMLElement; cur: HTMLElement;
};
type S2 = {
  p: HTMLElement; cap: HTMLElement; l1: HTMLElement; l2: HTMLElement; c1: HTMLElement; c2: HTMLElement;
  chans: { el: HTMLElement; ch: HTMLElement; on: HTMLElement; st: HTMLElement }[];
  fu: HTMLElement; hand: SVGElement; fill: HTMLElement; kn: HTMLElement;
};
type S3 = {
  g: Geo; tag: HTMLElement; m1: HTMLElement; m2: HTMLElement; m3: HTMLElement; btn: HTMLElement; bg: HTMLElement;
  t1: HTMLElement; t2: HTMLElement; rip: HTMLElement; d1: HTMLElement; d2: HTMLElement; cur: HTMLElement;
};
type S4 = {
  s: SVGElement[]; lab: SVGElement[]; rows: HTMLElement[]; nums: HTMLElement[][]; pills: HTMLElement[];
  thead: HTMLElement; t1: HTMLElement; t2: HTMLElement; tot: HTMLElement; pay: HTMLElement;
};

// B4: cumulative signups over 14 days (x 0..344, y: 0..20 signups in 80px; baseline y = 88)
const CX = (i: number) => (i / 13) * 344;
const CY = (v: number) => 88 - (v / 20) * 80;
const SERIES = {
  jonas: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14],
  tomas: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15, 16, 17, 18, 19],
  nia: [0, 0, 1, 1, 2, 3, 4, 5, 6, 8, 9, 10, 10, 11],
};
const pathOf = (v: number[]) => "M" + v.map((n, i) => `${CX(i).toFixed(1)} ${CY(n).toFixed(1)}`).join(" L");

const c1 = new WeakMap<HTMLElement, S1>();
const c2 = new WeakMap<HTMLElement, S2>();
const c3 = new WeakMap<HTMLElement, S3>();
const c4 = new WeakMap<HTMLElement, S4>();

function look1(r: HTMLElement): S1 {
  let s = c1.get(r);
  if (s) return s;
  const rows = all(r, "row");
  s = {
    g: geo(r), a: one(r, "a"), b: one(r, "b"), url: one(r, "url"), c1: one(r, "c1"), chip: one(r, "chip"), l1: one(r, "l1"), l2: one(r, "l2"),
    bud: one(r, "bud"), c2: one(r, "c2"), btn: one(r, "btn"), rip: one(r, "rip"), n1: one(r, "n1"), n2: one(r, "n2"), rows,
    bars: rows.map((x) => sub(x, ".jn-bar i")), scs: all(r, "sc"), note: one(r, "note"), strip: one(r, "strip"),
    av1: one(r, "av1"), av2: one(r, "av2"), th: one(r, "th"), thumb: one(r, "thumb"), bub: one(r, "bub"), cur: one(r, "cur"),
  };
  c1.set(r, s);
  return s;
}
function look2(r: HTMLElement): S2 {
  let s = c2.get(r);
  if (s) return s;
  s = {
    p: one(r, "p"), cap: one(r, "cap"), l1: one(r, "l1"), l2: one(r, "l2"), c1: one(r, "c1"), c2: one(r, "c2"),
    chans: all(r, "chan").map((el) => ({ el, ch: sub(el, ".jn-ch"), on: sub(el, ".jn-ch .on"), st: sub(el, ".jn-stat") })),
    fu: one(r, "fu"), hand: svgOne(r, "hand"), fill: one(r, "fill"), kn: one(r, "kn"),
  };
  c2.set(r, s);
  return s;
}
function look3(r: HTMLElement): S3 {
  let s = c3.get(r);
  if (s) return s;
  s = {
    g: geo(r), tag: one(r, "tag"), m1: one(r, "m1"), m2: one(r, "m2"), m3: one(r, "m3"), btn: one(r, "btn"), bg: one(r, "bg"),
    t1: one(r, "t1"), t2: one(r, "t2"), rip: one(r, "rip"), d1: one(r, "d1"), d2: one(r, "d2"), cur: one(r, "cur"),
  };
  c3.set(r, s);
  return s;
}
function look4(r: HTMLElement): S4 {
  let s = c4.get(r);
  if (s) return s;
  const rows = all(r, "trow");
  s = {
    // DOM order: s0 grey = Nia, s1 green = Jonas, s2 ink = Tomás
    s: [svgOne(r, "s0"), svgOne(r, "s1"), svgOne(r, "s2")],
    lab: svgAll(r, "lab"), rows,
    nums: rows.map((x) => Array.from(x.querySelectorAll<HTMLElement>("[data-v]"))),
    pills: all(r, "verdict"), thead: one(r, "thead"), t1: one(r, "t1"), t2: one(r, "t2"), tot: one(r, "tot"), pay: one(r, "pay"),
  };
  // paths are set once, when the lookup is cached
  s.s[0].setAttribute("d", pathOf(SERIES.nia));
  s.s[1].setAttribute("d", pathOf(SERIES.jonas));
  s.s[2].setAttribute("d", pathOf(SERIES.tomas));
  c4.set(r, s);
  return s;
}

// ---- hand cursor + ripple --------------------------------------------------------------------------------------

/** ripple: scale + fade */
function setRip(el: HTMLElement, t: number) {
  put(el, t > 0 && t < 1 ? 0.55 * (1 - t) : 0, 0, 0, t > 0 ? 0.15 + t * 1.5 : 0.15);
}
/** the fingertip inside the 32px hand icon */
const HAND_TIP = [14, 2] as const;

/** quadratic curve from the card's lower right corner to the button; all in unscaled layout px inside the card wrapper */
function curPos(btn: HTMLElement, wrap: HTMLElement, t: number, sx: number, sy: number) {
  const b = relPos(btn, wrap);
  const ex = b.x + b.w * 0.5 + 70, ey = b.y + b.h * 0.5;
  const C = { x: ex + 120, y: ey + 36 };
  const u = 1 - t;
  return { x: u * u * sx + 2 * u * t * C.x + t * t * ex, y: u * u * sy + 2 * u * t * C.y + t * t * ey, ex, ey, b };
}

function setLeftTop(el: HTMLElement, x: number, y: number) {
  const xs = `${x.toFixed(1)}px`, ys = `${y.toFixed(1)}px`;
  if (el.style.left !== xs) el.style.left = xs;
  if (el.style.top !== ys) el.style.top = ys;
}

function setCursor(cur: HTMLElement, cp: { x: number; y: number }, o: number, scale: number, t: number) {
  cur.style.opacity = o.toFixed(3);
  cur.style.transform = `translate3d(${(cp.x - HAND_TIP[0] + Math.sin(t * 1.7) * 1.2).toFixed(1)}px,${(cp.y - HAND_TIP[1] + Math.cos(t * 2.1) * 1.2).toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
}

// ---- scenes ---------------------------------------------------------------------------------------------------

const scene1: Scene = (root, m, t) => {
  const s = look1(root);
  // A: form
  typeInto(s.url, TYPED.url, seg(m, 0.02, 0.12));
  vis(s.c1, m > 0.02 && m < 0.16);
  const chipO = eq(seg(m, 0.13, 0.17));
  put(s.chip, chipO, 0, 0, lerp(0.9, 1, chipO));
  typeInto(s.l1, TYPED.does, seg(m, 0.17, 0.215));
  typeInto(s.l2, TYPED.price, seg(m, 0.2, 0.23));
  typeInto(s.bud, TYPED.budget, seg(m, 0.245, 0.3));
  vis(s.c2, m > 0.245 && m < 0.33);
  const aOut = sine(seg(m, 0.43, 0.49));
  put(s.a, 1 - aOut, 0, -12 * aOut, 1);
  // press feedback
  const press = seg(m, 0.385, 0.405) * (1 - seg(m, 0.405, 0.43));
  s.btn.style.transform = `scale(${1 - 0.03 * press})`;
  setRip(s.rip, seg(m, 0.395, 0.5));
  // cursor
  const ct = eq(seg(m, 0.3, 0.385));
  const cp = curPos(s.btn, s.g.wrap, ct, s.g.W + 36, s.g.H - 8);
  setLeftTop(s.rip, cp.ex - cp.b.x, cp.ey - cp.b.y);
  setCursor(s.cur, cp, seg(m, 0.3, 0.33) * (1 - sine(seg(m, 0.45, 0.5))), 1 - 0.14 * press, t);
  // B: list
  const bIn = sine(seg(m, 0.44, 0.5));
  put(s.b, bIn, 0, 12 * (1 - bIn), 1);
  const cnt = eq(seg(m, 0.47, 0.55));
  setText(s.n1, fmtN(31 * cnt));
  setText(s.n2, fmtN(347 * cnt));
  s.rows.forEach((r, i) => {
    const a = 0.47 + 0.035 * i;
    const o = eq(seg(m, a, a + 0.04));
    put(r, o, 0, 10 * (1 - o), 1);
    const tg = [91, 86, 82][i] ?? 80;
    const k = eq(seg(m, a + 0.02, a + 0.1));
    s.bars[i].style.transform = `scaleX(${((tg / 100) * k).toFixed(4)})`;
    setText(s.scs[i], Math.round(tg * k));
  });
  put(s.note, eq(seg(m, 0.6, 0.64)), 0, 0, 1);
  const si = eq(seg(m, 0.63, 0.68));
  put(s.strip, si, 0, 14 * (1 - si), 1);
  const a1 = eq(seg(m, 0.64, 0.68)), a2 = eq(seg(m, 0.66, 0.7));
  put(s.av1, a1, 0, 0, lerp(0.6, 1, a1));
  put(s.av2, a2, 0, 0, lerp(0.6, 1, a2));
  const n = m >= 0.73 ? 2 : m >= 0.7 ? 1 : 0;
  setText(s.th, n);
  const bump = n === 1 ? 1 - seg(m, 0.7, 0.73) : n === 2 ? 1 - seg(m, 0.73, 0.76) : 0;
  s.thumb.style.transform = `scale(${1 + 0.18 * bump})`;
  const bi = eq(seg(m, 0.74, 0.79));
  put(s.bub, bi, 0, 8 * (1 - bi), 1);
};

const scene2: Scene = (root, m) => {
  const s = look2(root);
  setText(s.p, "$" + fmtN(250 * eq(seg(m, 0.02, 0.11))));
  put(s.cap, eq(seg(m, 0.1, 0.16)), 0, 0, 1);
  typeInto(s.l1, TYPED.pitch1, seg(m, 0.16, 0.3));
  typeInto(s.l2, TYPED.pitch2, seg(m, 0.3, 0.44));
  vis(s.c1, m > 0.16 && m < 0.31);
  vis(s.c2, m > 0.3 && m < 0.47);
  s.chans.forEach((c, i) => {
    const a = [0.46, 0.53, 0.59, 0.65][i] ?? 0.65;
    const o = eq(seg(m, a, a + 0.05));
    c.on.style.opacity = o.toFixed(3);
    put(c.st, o, 0, 4 * (1 - o), 1);
    c.st.style.color = i === 0 ? `color-mix(in srgb,var(--jn-good) ${(o * 100).toFixed(0)}%,var(--jn-sub))` : "";
    c.ch.style.transform = `scale(${1 + 0.03 * Math.sin(Math.PI * seg(m, a, a + 0.06))})`;
  });
  const fo = eq(seg(m, 0.69, 0.74));
  put(s.fu, fo, 0, 6 * (1 - fo), 1);
  // clock tick: four discrete ticks of the hand while the follow-up row settles
  const tk = Math.floor(seg(m, 0.7, 0.8) * 4.999);
  const tr = eq(clamp(seg(m, 0.7, 0.8) * 4.999 - tk));
  s.hand.style.transform = `rotate(${(tk + tr) * 30}deg)`;
  const g = sine(seg(m, 0.78, 0.84));
  s.fill.style.opacity = String(g);
  s.kn.style.transform = `translateX(${16 * g}px)`;
};

const scene3: Scene = (root, m, t) => {
  const s = look3(root);
  const e1 = eq(seg(m, 0.03, 0.1)), e2 = eq(seg(m, 0.14, 0.21)), e3 = eq(seg(m, 0.27, 0.34));
  put(s.m1, e1, -12 * (1 - e1), 0, 1);
  put(s.m2, e2, 12 * (1 - e2), 0, 1);
  put(s.m3, e3, -12 * (1 - e3), 0, 1);
  put(s.tag, eq(seg(m, 0.14, 0.2)), 0, 0, 1);
  const press = seg(m, 0.5, 0.52) * (1 - seg(m, 0.52, 0.56));
  s.btn.style.transform = `scale(${1 - 0.03 * press})`;
  const ct = eq(seg(m, 0.38, 0.5));
  const cp = curPos(s.btn, s.g.wrap, ct, s.g.W + 36, s.g.H - 8);
  setLeftTop(s.rip, cp.ex - cp.b.x, cp.ey - cp.b.y);
  setRip(s.rip, seg(m, 0.51, 0.63));
  setCursor(s.cur, cp, seg(m, 0.38, 0.42) * (1 - sine(seg(m, 0.64, 0.7))), 1 - 0.14 * press, t);
  const ag = sine(seg(m, 0.53, 0.6));
  s.bg.style.opacity = String(ag);
  s.t1.style.opacity = String(1 - seg(ag, 0, 0.45));
  s.t2.style.opacity = String(seg(ag, 0.55, 1));
  const d1 = eq(seg(m, 0.6, 0.68)), d2 = eq(seg(m, 0.68, 0.76));
  put(s.d1, d1, 0, 12 * (1 - d1), 1);
  put(s.d2, d2, 0, 12 * (1 - d2), 1);
};

const scene4: Scene = (root, m) => {
  const s = look4(root);
  // lines: Tomás (ink) first, then Jonas, then Nia
  const order = [2, 1, 0], st = [0.02, 0.07, 0.12];
  order.forEach((si, i) => {
    const d = eq(seg(m, st[i], st[i] + 0.18));
    s.s[si].style.strokeDashoffset = (1 - d).toFixed(4);
    put(s.lab[i], eq(seg(m, st[i] + 0.14, st[i] + 0.2)), 0, 0, 1);
  });
  put(s.thead, eq(seg(m, 0.2, 0.26)), 0, 0, 1);
  s.rows.forEach((r, i) => {
    const a = 0.26 + 0.06 * i;
    const o = eq(seg(m, a, a + 0.04));
    put(r, o, 0, 8 * (1 - o), 1);
    const c = eq(seg(m, a + 0.01, a + 0.17));
    s.nums[i].forEach((e) => {
      const v = Number(e.dataset.v) * c;
      setText(e, e.dataset.f === "$" ? "$" + v.toFixed(2) : fmtN(v));
    });
    const po = eq(seg(m, 0.5 + 0.045 * i, 0.55 + 0.045 * i));
    put(s.pills[i], po, 0, 0, lerp(0.85, 1, po));
  });
  const to = eq(seg(m, 0.56, 0.62));
  put(s.tot, to, 0, 8 * (1 - to), 1);
  const tc = eq(seg(m, 0.58, 0.74));
  setText(s.t1, fmtN(44 * tc));
  setText(s.t2, "$" + (22.27 * tc).toFixed(2));
  put(s.pay, eq(seg(m, 0.74, 0.8)), 0, 0, 1);
};

/** index = beat 0..3; m = local progress of the beat, t = seconds */
export const SCENES: Scene[] = [scene1, scene2, scene3, scene4];

/** beat i fully played (m = 1, t = 0) with the hand cursor hidden: for the phone / reduced-motion list */
export function sceneFinal(i: number, root: HTMLElement): void {
  const fn = SCENES[i];
  if (!fn) return;
  fn(root, 1, 0);
  const cur = root.querySelector<HTMLElement>('[data-r="cur"]');
  if (cur) cur.style.opacity = "0";
}
