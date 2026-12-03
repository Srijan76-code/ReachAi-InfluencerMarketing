"use client";

// The light statement screen (owner, Dec 2026; reference: tyshahello.win). Two lines, three picture pills, nothing else.
//   E (0 → 1) the section scrolling in under the hero (same background, nothing drawn: a plain continuous scroll)
//   S (0 → 1) the words come up from faint to ink one by one, overlapping, and each pill opens as its word arrives
//   X (0 → 1) the last pill grows into the whole screen (a clip-path that starts exactly on the pill and opens to full bleed),
//             while the sentence steps aside and the opening shape turns black, so it is black exactly when it is full: the problem page
// Everything is a pure function of those clocks (set by the scroll, see StatementWheel), so it runs backwards just as well.
// The technique is the reference's own, read from its source: the pill is swapped for a full-screen copy of its picture,
// clipped to the pill's box and counter-scaled so the crop matches, then the clip opens. No width or height is animated, so the
// text never re-wraps. Pictures are in /landing/statement/ (prompts in docs/plans/portrait-prompts.md); until they exist
// soft tinted block stands in, so the layout and the animation work already.
import { useLayoutEffect, useRef, useState } from "react";
import { STATEMENT, NOTES, PILLS, type NoteId, type PillId, type Token } from "./content";
import { Glyph } from "./icons";
import { clamp01, smooth } from "./scene";

// ---------- the sentence ----------
const FAINT = 0.14;                 // how visible a word is before its turn
const WORDS_FROM = 0.02, WORD_STEP = 0.05, WORD_LEN = 0.16;   // along S: where the first word starts, the gap between words, how long each takes (so about three are in motion at once)
const PILL_EM = 2.15;               // a pill is this many em wide, and 0.82 high
const OPEN_BY = 0.9;                // the window is fully open at this share of X; the page finishes fading in after
const ASPECT = 1.5;                 // the pictures are 3:2
export const WORDS_END = WORDS_FROM + (STATEMENT.flat().length - 1) * WORD_STEP + WORD_LEN;   // where along S the last word is fully in

// the hand notes (owner, Dec 2026): the three numbers, sketched in the hero's pen. Each is drawn along S so that it is finished exactly as its
// own word is (the pen starts as the pill before the word starts to open), and it runs backwards with the scroll.
const WORD_INDEX = (w: string) => STATEMENT.flat().findIndex((t) => t === w);
const NOTE_IDS = Object.keys(NOTES) as NoteId[];
const NOTE_SPAN = Object.fromEntries(NOTE_IDS.map((id) => {
  const i = WORD_INDEX(NOTES[id].word);
  return [id, { from: WORDS_FROM + (i - 1) * WORD_STEP, to: WORDS_FROM + i * WORD_STEP + WORD_LEN }];
})) as Record<NoteId, { from: number; to: number }>;
// where each pen sits, in em of the sentence from its word's top and edge: `tip` is where the arrow stops (a little short of the word, so it
// points at it rather than touching it), `rot` tilts the hero's loop arrow flat enough to fit the gaps, `flip`/`up` mirror it
const ARROW = 0.4;                  // every arrow is the same length
const NOTE_EM = 82.3;               // the sentence's size (px) at 1280 and wider, which the notes' pen sizes are drawn for; below that they shrink with the sentence
// one pen for all three notes: a plain hook (a flat run that bends at the end), no loops. Mirrored, tilted or turned over per note.
const SHAPES = {
  arc: { stroke: "M0 0 C 70 -6 120 14 132 78", head: "M136.2 64.7 L132 78 L123.3 67.1", end: [132, 78] },
} as const;
const CHORD = Math.hypot(190, 168);   // the arrow's length (kept from the hero's loop so the size is unchanged)
const PLACES: Record<NoteId, { shape: keyof typeof SHAPES; x: "left" | "centre" | "right"; ax: number; ay: number; text: "left" | "right"; flip: boolean; up: boolean; rot: number; s: number }> = {
  // all three use the same plain arc (no loops): a flat run that bends onto its word.
  // above the first line: the pen starts up and to the left, runs right and comes down onto the pill
  views: { shape: "arc", x: "centre", ax: 0, ay: -0.5, text: "left", flip: false, up: false, rot: 0, s: ARROW },
  // right of the short second line: the same arc mirrored and tilted, so it arches in from the right and points down-left at "likes."
  likes: { shape: "arc", x: "right", ax: 0.3, ay: 0.45, text: "right", flip: true, up: false, rot: -35, s: ARROW },
  // under the last line: the same arc turned upside down, so it runs right and bends up onto "zero"
  zero: { shape: "arc", x: "centre", ax: 0, ay: 1.3, text: "left", flip: false, up: true, rot: 0, s: ARROW },
};


// the pill's own crop: a cover fit with a focal point, the same maths for the pill and for the full screen
function cover(w: number, h: number, a: number, px: number, py: number) {
  const dw = w / h >= a ? w : h * a, dh = dw / a;
  return { dw, dh, ox: (w - dw) * px, oy: (h - dh) * py };
}

// the tinted gradients (SVG, 3:2): the pill shows a centre strip of each
export const photo = (p: { src: string; pos: string }): React.CSSProperties => ({ backgroundImage: `url(${p.src})`, backgroundSize: "cover", backgroundPosition: p.pos });

// a small flat tonal icon centred on a pill (or on the full-screen copy)
export function Icon({ id, fit = false }: { id: PillId; fit?: boolean }) {
  const p = PILLS[id];
  return (
    <svg
      viewBox="0 0 24 24" aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={fit ? { width: "100%", height: "100%" } : { height: `${p.size}%`, aspectRatio: "1" }}
    >
      <Glyph id={id} tone={p.tone} />
    </svg>
  );
}

function Pill({ id, k, i }: { id: PillId; k: number; i: number }) {
  const p = PILLS[id];
  return (
    <span
      data-st-pill data-k={k} data-i={i} data-id={id}
      className="relative mr-[0.24em] inline-block h-[0.82em] shrink-0 overflow-hidden rounded-full align-[-0.08em]"
      style={{ width: 0, ...photo(p) }}
    >
      <Icon id={id} />
    </span>
  );
}

function Line({ tokens, from, pillsBefore }: { tokens: Token[]; from: number; pillsBefore: number }) {
  let pill = pillsBefore;
  return (
    <span className="block whitespace-nowrap max-[767px]:whitespace-normal max-[767px]:[text-wrap:balance]">
      {tokens.map((t, j) =>
        typeof t === "string" ? (
          <span key={j} data-st-word data-i={from + j} className="mr-[0.24em] inline-block">{t}</span>
        ) : (
          <Pill key={j} id={t.pill} k={pill++} i={from + j} />
        ),
      )}
    </span>
  );
}

// where each line starts: how many tokens and how many pills come before it (a pill's index is what the last pill is found by)
const OFFSETS = STATEMENT.map((_, n) => {
  const before = STATEMENT.slice(0, n).flat();
  return { from: before.length, pills: before.filter((t) => typeof t !== "string").length };
});

export function StatementScene() {
  return (
    <div data-st-in data-d={0} className="absolute inset-x-[var(--sx)] top-[var(--cy)] -translate-y-1/2">
      <p data-st-sentence className="text-[clamp(34px,calc((min(100vw,var(--lp-max))_-_2_*_var(--sx))/13.8),128px)] font-medium leading-[1.08] tracking-[-0.045em] text-[var(--lp-ink)]">
        {STATEMENT.map((line, n) => <Line key={n} tokens={line} from={OFFSETS[n].from} pillsBefore={OFFSETS[n].pills} />)}
      </p>
      <StatementNotes />
    </div>
  );
}

// ---------- the hand notes ----------
// They sit in the sentence's own box, so they rise, fade and step aside with it. Each is placed from where its word is once every pill is
// open (the layout it settles into). `updateStatement` draws them: the text is uncovered left to right, then the arrow is drawn.
type Tip = { x: number; y: number };

function Note({ id, tip, k }: { id: NoteId; tip: Tip; k: number }) {
  const g = PLACES[id], shape = SHAPES[g.shape], r = (g.rot * Math.PI) / 180;
  const sc = g.s * k * (CHORD / Math.hypot(shape.end[0], shape.end[1]));   // k: how big the sentence is against the size the pen was drawn for
  const ex = (shape.end[0] * Math.cos(r) - shape.end[1] * Math.sin(r)) * sc, ey = (shape.end[0] * Math.sin(r) + shape.end[1] * Math.cos(r)) * sc;   // where the arrow ends, from where it starts
  const sx = g.flip ? tip.x + ex : tip.x - ex, sy = g.up ? tip.y + ey : tip.y - ey;                               // where the pen starts
  const w = 1.4 / sc;
  return (
    <div data-note={id} data-from={NOTE_SPAN[id].from} data-to={NOTE_SPAN[id].to} className="absolute left-0 top-0">
      <div className={`absolute ${g.text === "right" ? "" : "-translate-x-full"}`} style={{ left: g.text === "right" ? sx + 10 * k : sx - 10 * k, top: sy - 17 * k }}>
        <div className="lp-tilt"><div data-note-text className="lp-hand lp-hand-lg lp-hand-line" style={{ clipPath: "inset(-40% 100% -70% -8%)", fontSize: 28 * k, lineHeight: `${34 * k}px` }}>{NOTES[id].text}</div></div>
      </div>
      <svg className="pointer-events-none absolute left-0 top-0" style={{ overflow: "visible", color: "var(--lp-pen)" }} width="1" height="1" aria-hidden="true">
        <g transform={`translate(${sx} ${sy}) scale(${g.flip ? -sc : sc} ${g.up ? -sc : sc}) rotate(${g.rot})`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {[shape.stroke, shape.head].map((d, k) => (
            <g key={k} data-note-pen={k}>
              <path d={d} pathLength={1} strokeWidth={w * 0.6} opacity={0.28} transform="translate(0.9 0.7)" strokeDasharray="1 2" strokeDashoffset={1} style={{ visibility: "hidden" }} />
              <path d={d} pathLength={1} strokeWidth={w} opacity={0.85} strokeDasharray="1 2" strokeDashoffset={1} style={{ visibility: "hidden" }} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

function StatementNotes() {
  const root = useRef<HTMLDivElement>(null);
  const [tips, setTips] = useState<{ at: Record<NoteId, Tip>; k: number } | null>(null);

  // where each note points: from the edge of its word, a little way off, so the arrow stops short of it
  useLayoutEffect(() => {
    const box = root.current?.parentElement;
    if (!box) return;
    const measure = () => {
      const sentence = box.querySelector<HTMLElement>("[data-st-sentence]")!;
      const em = parseFloat(getComputedStyle(sentence).fontSize);
      const pills = [...box.querySelectorAll<HTMLElement>("[data-st-pill]")].map((p) => [p, p.style.width, p.style.marginRight] as const);
      pills.forEach(([p]) => { p.style.width = `${PILL_EM * em}px`; p.style.marginRight = `${0.24 * em}px`; });
      const next = {} as Record<NoteId, Tip>;
      NOTE_IDS.forEach((id) => {
        const a = NOTES[id].anchor, g = PLACES[id];
        const w = box.querySelector<HTMLElement>(a.startsWith("pill:") ? `[data-st-pill][data-k="${a.slice(5)}"]` : `[data-st-word][data-i="${WORD_INDEX(a)}"]`)!;
        const x = (g.x === "right" ? w.offsetLeft + w.offsetWidth : g.x === "centre" ? w.offsetLeft + w.offsetWidth / 2 : w.offsetLeft) + g.ax * em;
        next[id] = { x, y: w.offsetTop + g.ay * em };
      });
      pills.forEach(([p, w, m]) => { p.style.width = w; p.style.marginRight = m; });
      const k = Math.min(1, em / NOTE_EM);
      setTips((old) => (old && old.k === k && NOTE_IDS.every((id) => old.at[id].x === next[id].x && old.at[id].y === next[id].y) ? old : { at: next, k }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={root} className="pointer-events-none absolute left-0 top-0 max-[767px]:hidden">
      {tips && NOTE_IDS.map((id) => <Note key={id} id={id} tip={tips.at[id]} k={tips.k} />)}
    </div>
  );
}

// the pen, by the clock: the text is uncovered first, then the arrow (its head last) is drawn
function drawNotes(root: HTMLElement, S: number) {
  root.querySelectorAll<HTMLElement>("[data-note]").forEach((n) => {
    const from = Number(n.dataset.from), to = Number(n.dataset.to);
    const p = clamp01((S - from) / (to - from));
    const text = clamp01(p / 0.4), arrow = clamp01((p - 0.35) / 0.65);
    const t = n.querySelector<HTMLElement>("[data-note-text]")!;
    t.style.clipPath = text >= 1 ? "inset(-40% -20% -70% -8%)" : `inset(-40% ${((1 - smooth(0, 1, text)) * 100).toFixed(1)}% -70% -8%)`;
    n.querySelectorAll<SVGElement>("[data-note-pen]").forEach((g) => {
      const head = g.dataset.notePen === "1";
      const a = head ? clamp01((arrow - 0.9) / 0.1) : clamp01(arrow / 0.9);
      g.querySelectorAll<SVGPathElement>("path").forEach((path, i) => {
        const lag = i === 0 ? clamp01(a - 0.08) : a;                      // the faint second pass trails the firm one
        path.style.strokeDashoffset = String(1 - smooth(0, 1, lag));
        path.style.visibility = lag <= 0 ? "hidden" : "visible";
      });
    });
  });
}

// ---------- the plain sentence, for phones and reduced motion (the same words, the pills open, no animation) ----------

export function Sentence({ className }: { className: string }) {
  return (
    <p className={`font-medium leading-[1.12] tracking-[-0.045em] text-[var(--lp-ink)] ${className}`}>
      {STATEMENT.map((line, i) => (
        <span key={i} className="block [text-wrap:balance]">
          {line.map((t, j) =>
            typeof t === "string" ? (
              <span key={j} data-token className="mr-[0.24em] inline-block whitespace-pre">{t}</span>
            ) : (
              <span
                key={j} data-token aria-hidden
                className="relative mr-[0.24em] inline-block h-[0.82em] overflow-hidden rounded-full align-[-0.08em]"
                style={{ width: `${PILL_EM}em`, ...photo(PILLS[t.pill]) }}
              >
                <Icon id={t.pill} />
              </span>
            ),
          )}
        </span>
      ))}
    </p>
  );
}

// ---------- the scene driver's half ----------

export function updateStatement(root: HTMLElement, S: number, E: number, X: number) {
  const all = (sel: string) => root.querySelectorAll<HTMLElement>(sel);
  const gone = smooth(0, 0.35, X);                       // the sentence steps aside as the pill grows

  // E: the sentence is simply there as the section scrolls in (a plain continuous scroll from the hero, same background, no edge)
  drawNotes(root, S);
  all("[data-st-in]").forEach((el) => {
    const d = Number(el.dataset.d);
    el.style.opacity = String(smooth(d, d + 0.3, E) * (1 - gone));
  });

  // S: each word comes up from faint to ink in its turn; each pill opens as its own turn comes
  const sentence = root.querySelector<HTMLElement>("[data-st-sentence]")!;
  let em = Number(sentence.dataset.em);                    // cached: reading the computed size every frame forces a layout (cleared when the layout changes)
  if (!em) { em = parseFloat(getComputedStyle(sentence).fontSize); sentence.dataset.em = String(em); }
  const turn = (i: number) => smooth(WORDS_FROM + i * WORD_STEP, WORDS_FROM + i * WORD_STEP + WORD_LEN, S);
  all("[data-st-word]").forEach((w) => { w.style.opacity = String(FAINT + (1 - FAINT) * turn(Number(w.dataset.i))); });
  all("[data-st-pill]").forEach((p) => {
    const t = turn(Number(p.dataset.i));
    p.style.width = `${(PILL_EM * em * t).toFixed(2)}px`;
    p.style.marginRight = `${(0.24 * em * t).toFixed(2)}px`;
    p.style.opacity = p.dataset.k === "2" && X > 0.002 ? "0" : "1";       // the last pill hands over to the full-screen copy
  });
}

// ---------- the last pill grows into the screen ----------
// `scene` holds `[data-fill]` (the layer), its `[data-fill-img]` and `[data-fill-scrim]`, and the last pill. The layer is the pill's
// picture at full size, clipped to the pill's own box; opening the clip to the whole screen while the picture is scaled and shifted
// back to match the pill's crop makes the pill itself seem to grow (the same maths as the reference, which was read from its code).
export function createFill(scene: HTMLElement) {
  const layer = scene.querySelector<HTMLElement>("[data-fill]")!;
  const img = layer.querySelector<HTMLElement>("[data-fill-img]")!;   // a div carrying the picture (and its tint behind it), sized to the picture's own shape
  const icon = layer.querySelector<HTMLElement>("[data-fill-icon]")!;       // the pill's icon, kept at its own size while the background opens, then faded
  const pill = scene.querySelector<HTMLElement>('[data-st-pill][data-k="2"]')!;
  let box: { t: number; r: number; b: number; l: number; ph: number; k0: number; cx: number; cy: number } | null = null;
  let ratio = ASPECT;

  // the picture's real shape, once it has loaded (the layout is worked out for a 3:2 picture until then)
  const probe = new Image();
  probe.onload = () => { if (probe.naturalWidth && probe.naturalHeight) { ratio = probe.naturalWidth / probe.naturalHeight; box = null; measure(); } };
  probe.src = PILLS[pill.dataset.id as PillId].src;

  // where the pill is when it is fully open, in the scene's own pixels (done when first needed, and again after a resize)
  const measure = () => {
    const all = [...scene.querySelectorAll<HTMLElement>("[data-st-pill]")].map((p) => [p, p.style.width, p.style.marginRight] as const);
    const em = parseFloat(getComputedStyle(scene.querySelector<HTMLElement>("[data-st-sentence]")!).fontSize);
    all.forEach(([p]) => { p.style.width = `${PILL_EM * em}px`; p.style.marginRight = `${0.24 * em}px`; });
    // the sentence may be mid-landing (offset by a transform); measure it where it will rest
    const moved = [...scene.querySelectorAll<HTMLElement>("[data-st-in]")].map((el) => [el, el.style.transform] as const);
    moved.forEach(([el]) => { el.style.transform = "none"; });
    const s = scene.getBoundingClientRect(), r = pill.getBoundingClientRect();
    moved.forEach(([el, t]) => { el.style.transform = t; });
    all.forEach(([p, w, m]) => { p.style.width = w; p.style.marginRight = m; });
    const W = scene.clientWidth, H = scene.clientHeight;
    const l = r.left - s.left, t = r.top - s.top, pw = r.width, ph = r.height;
    const pos = PILLS.zero.pos.split(" ").map((v) => parseFloat(v) / 100);
    const P = cover(pw, ph, ratio, pos[0] ?? 0.5, pos[1] ?? 0.5), F = cover(W, H, ratio, 0.5, 0.5);
    box = {
      t, l, ph, r: W - (l + pw), b: H - (t + ph),
      k0: P.dw / F.dw,
      cx: l + P.ox + P.dw / 2 - (F.ox + F.dw / 2),
      cy: t + P.oy + P.dh / 2 - (F.oy + F.dh / 2),
    };
    const side = (PILLS.zero.size / 100) * ph;
    icon.style.left = `${(l + pw / 2 - side / 2).toFixed(1)}px`; icon.style.top = `${(t + ph / 2 - side / 2).toFixed(1)}px`;
    icon.style.width = `${side.toFixed(1)}px`; icon.style.height = `${side.toFixed(1)}px`;
    img.style.left = `${F.ox.toFixed(1)}px`; img.style.top = `${F.oy.toFixed(1)}px`;
    img.style.width = `${F.dw.toFixed(1)}px`; img.style.height = `${F.dh.toFixed(1)}px`;
  };

  return {
    invalidate: () => { box = null; },
    prepare: () => { if (!box) measure(); },       // done on load and resize, so the first frame of the window never pays for it
    update(X: number, warm = false) {
      if (X <= 0.002) {
        // before the window opens it is kept painted at a hair's opacity (not hidden), so the dark page's first paint happens early, off the critical moment
        if (warm) { layer.style.visibility = "visible"; layer.style.opacity = "0.002"; layer.style.clipPath = "none"; } else { layer.style.visibility = "hidden"; layer.style.opacity = "1"; }
        return;
      }
      layer.style.opacity = "1";
      if (!box) measure();
      const b = box!, T = clamp01(X / OPEN_BY);       // the window is fully open a little before X ends, so no light sliver lingers
      const J = 0.75 * T + 0.25 * Math.sin(T * Math.PI / 2), O = 1 - J;   // mostly a straight line (the same pace per scroll as the rest), with a little sine ease-out so it leaves the pill briskly and never settles into a stop
      layer.style.visibility = "visible";
      layer.style.clipPath = O < 0.0005 ? "none" : `inset(${(b.t * O).toFixed(1)}px ${(b.r * O).toFixed(1)}px ${(b.b * O).toFixed(1)}px ${(b.l * O).toFixed(1)}px round ${((b.ph / 2) * O).toFixed(1)}px)`;
      img.style.transform = `translate3d(${(b.cx * O).toFixed(1)}px, ${(b.cy * O).toFixed(1)}px, 0) scale(${(b.k0 + (1 - b.k0) * J).toFixed(4)})`;
      img.style.opacity = String(1 - smooth(0.05, 0.7, X));                        // the pill's tint gives way to the real page, which is pure black
      icon.style.opacity = String(1 - smooth(0, 0.3, X));
    },
  };
}
