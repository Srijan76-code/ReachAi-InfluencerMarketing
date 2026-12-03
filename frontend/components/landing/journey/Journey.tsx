"use client";

// The whole campaign, told as one route. Owner picked "C · Staircase" (Dec 3, 2026): a staircase that runs diagonally
// down the page with ROUNDED corners, so the line and the camera glide instead of snapping. Each step is a line that
// runs in from the left to a node, drops down, and runs right to the next node. The camera follows the stairs, and
// the card and its copy are fixed to their step, so the line and the card always move together (nothing slides
// behind a card). The ink draws along the line as you scroll. A big faint numeral sits behind the copy. Light section.
//
// How it moves (docs/ANIMATION_GUIDE.md recipe 8): a tall track with a position:sticky stage (not a GSAP pin, which
// fights Lenis) and ONE ScrollTrigger that only sets a target progress. A ticker eases the shown progress toward it.
// render(p) is a pure function of the shown progress (timeline.ts has the one clock), so a resize, a late font or an
// anchor jump can never leave anything half-moved. The ink never stops: it only slows around a node while that beat's
// card plays, then speeds up to the next. The camera does the same (slow at a node, quick between nodes). A card
// appears just after the camera leaves the last step and plays while the ink passes its node, so every card's
// animation ends exactly when the next beat begins. Only transform and opacity change per frame, plus
// stroke-dashoffset, clip-path on the handwritten line, and the card's own text.
//
// Phones, tablets under 1180px and reduced motion: no pin, the same four beats as a plain list with every card in
// its finished state. On desktop that list is what screen readers read; the animated route is aria-hidden.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { clamp, eq, lerp, put, refs, seg, sine, vis, wipe } from "./anim";
import { PARTS as parts } from "./beats";
import { BEATS } from "./content";
import { BeatBlock, Closing, Header } from "./JourneyWorld";
import { BEAT_U, FADE, WIN, mOfP, uOfP } from "./timeline";
import "./journey.css";

const SCREENS = 14; // scroll length of the whole route, in screen heights: about 2.6 per step, the same for every step
// the animated route needs room: below this (tablets, short windows, reduced motion) the same story is a plain list
const DESKTOP = "(min-width: 1180px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const W = 1280; // the design space: the whole scene is laid out in 1280 x 720 px and scaled to fit the screen
const DESIGN_H = 720;
// the staircase, in world px. Step j has its node N_j at (AX + j*DX, AY + j*DY); the camera keeps the current node at
// the anchor (AX, AY) of the 1280 x 720 screen. Corners are quarter circles of radius R, so nothing is ever sharp.
const AX = 540, AY = 100; // where the current node sits on screen
const DX = 700, DY = 550; // one step: run right, then drop
const R = 110; // corner radius
const LEAD_X = 220; // the line starts this far left of the first node
const COPY_W = 300;
const CARD_GAP = 40; // clear space between the line and a card (or the copy)
const MID_DY = 260; // cards and copy are centred this far below their node (the middle of the 720 px screen)
const WORLD_W = AX + 5 * DX + 1400, WORLD_H = AY + 5 * DY + 800;
const Q = 1 - Math.SQRT1_2; // a corner's mid point sits Q*R inside the vertex
const nodeX = (j: number) => AX + j * DX;
const nodeY = (j: number) => AY + j * DY;
/** where beat j's node dot sits: the middle of the rounded corner */
const dotAt = (j: number): [number, number] => [nodeX(j) - Q * R, nodeY(j) + Q * R];

function stairD(k = 1, ox = 0, oy = 0) {
  const f = (x: number, y: number) => `${((x - ox) * k).toFixed(2)} ${((y - oy) * k).toFixed(2)}`;
  const r = (R * k).toFixed(2);
  let d = `M${f(AX - LEAD_X, AY)}`;
  for (let j = 0; j <= 4; j++) {
    const vx = nodeX(j), vy = nodeY(j), by = nodeY(j + 1);
    // right then down (clockwise), drop, then down and right (counter-clockwise)
    d += ` L${f(vx - R, vy)} A${r} ${r} 0 0 1 ${f(vx, vy + R)} L${f(vx, by - R)} A${r} ${r} 0 0 0 ${f(vx + R, by)}`;
  }
  return `${d} L${f(nodeX(5), nodeY(5))}`;
}
const ROAD = stairD();
const END: [number, number] = [nodeX(5), nodeY(5)];

// the small route in the top right corner: four stairs only (the risers under steps 1 to 4), each named. It is the same
// path as the big one, drawn from the foot of the title's riser to the bottom of the fourth riser (dash window below).
const MK = 0.045, MOX = AX + R, MOY = AY + DY; // mini px per world px, and the world point at the mini's (0,0)
const ARC = (Math.PI * R) / 2;
const ML0 = LEAD_X - R + 2 * ARC + (DY - 2 * R); // path length where the mini starts (foot of riser 0)
const ML1 = ML0 + 3 * (DX - 2 * R + 2 * ARC + DY - 2 * R) + (DX - 2 * R) + ARC + (DY - 2 * R); // and where it ends
const MINI_W = Math.ceil(((4 * DX - R) * MK)) + 6, MINI_H = Math.ceil((4 * DY - R) * MK) + 6;
const MINI = stairD(MK, MOX, MOY);
const mx = (x: number) => (x - MOX) * MK, my = (y: number) => (y - MOY) * MK;
type MapMode = "beside" | "top";
const SPLITS = [40, 43, 46] as const; // where the vertical line sits across the screen, in %: copy left of it, card right


/** the camera: where the world is, in steps (0..5). It holds still on every step while that step's card plays
 *  (route within +-WIN of the step) and moves to the next during the rest of the scroll, easing in and out. */
const camS = (u: number) => {
  const x = clamp(u, 0, 5);
  if (x <= WIN) return 0;
  const k = Math.min(4, Math.floor(x - WIN));
  const f = clamp((x - k - WIN) / (1 - 2 * WIN));
  return k + f * f * (3 - 2 * f);
};

/** Composition: while the camera rests on a step, the vertical line sits at SPLIT % of the screen width (owner, Dec 3:
 *  about 40 / 60, copy left of the line and a wider card area right of it); the same shift for every step, eased between
 *  steps with the camera. The title (start) and the closing line (end) rest unshifted. */
const shiftAt = (cs: number, spineX: number) => {
  const j = Math.min(4, Math.floor(cs));
  return lerp(j === 0 ? 0 : spineX - AX, j === 4 ? 0 : spineX - AX, cs - j);
};

function StartButton({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className="jn-cta p">{children}</button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className="jn-cta p">{children}</Link></Show>
    </>
  );
}

const Ctas = () => (
  <>
    <StartButton>Start free <ArrowRight size={14} aria-hidden /></StartButton>
    <Link href="/demo" className="jn-cta">See the demo</Link>
  </>
);

export function Journey() {
  const root = useRef<HTMLElement>(null);
  // TEMPORARY, for the owner to compare: where the line sits, and how the corner map's names sit. Remove after the pick.
  const [split, setSplit] = useState<number>(SPLITS[0]);
  const [map, setMap] = useState<MapMode>("beside");
  const splitRef = useRef<number>(SPLITS[0]);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { splitRef.current = split; redraw.current(); }, [split]);
  /* ----- desktop: the animated route ----- */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const frame = stage.querySelector<HTMLElement>(".jn-frame")!;
        const world = stage.querySelector<HTMLElement>(".jn-world")!;
        const ink = world.querySelector<SVGPathElement>(".jn-ink")!;
        const dots = Array.from(world.querySelectorAll<SVGCircleElement>(".jn-nodedot"));
        const hdr = world.querySelector<HTMLElement>("[data-r=hdr]")!;
        const closing = world.querySelector<HTMLElement>("[data-r=closing]")!;
        const cl1 = closing.querySelector<HTMLElement>("[data-r=cl1]")!;
        const cl2 = closing.querySelector<HTMLElement>("[data-r=cl2]")!;
        const mi = stage.querySelector<SVGPathElement>(".jn-mi")!;
        const mdots = Array.from(stage.querySelectorAll<SVGCircleElement>(".jn-md"));
        const mlabs = Array.from(stage.querySelectorAll<HTMLElement>(".jn-ml"));

        const beats = BEAT_U.map((uB, i) => {
          const sec = world.querySelectorAll<HTMLElement>(".jn-beat")[i];
          const q = refs(sec);
          const o = { uB, i, sec, wrap: q.one("wrap"), copy: q.one("copy"), num: q.one("num"), h: q.one("h"), bd: q.one("bd"), nm: q.one("nm"), ap: q.all("ap") };
          const nx = nodeX(uB), cy = nodeY(uB) + MID_DY;
          // the card sits right of the drop, the copy left of it; both are fixed to their step
          o.wrap.style.left = `${nx + CARD_GAP}px`;
          o.wrap.style.top = `${cy}px`;
          o.copy.style.left = `${nx - CARD_GAP - COPY_W}px`;
          o.copy.style.top = `${cy}px`;
          return o;
        });
        // the title waits on step 0 (camera at rest), the closing line on step 5
        hdr.style.top = `${AY + 180}px`;
        hdr.style.left = `${AX - CARD_GAP - COPY_W}px`; // same left edge as every step copy
        closing.style.left = `${nodeX(5) - AX}px`;
        closing.style.top = `${nodeY(5) - AY + 290}px`;

        // lengths along the line: total, and at each beat's node (found on the line itself, so the nodes are exact)
        const TOT = ink.getTotalLength();
        ink.style.strokeDasharray = `${TOT} ${TOT}`;
        const MTOT = mi.getTotalLength();
        const MS = MTOT / TOT; // mini length per world length
        const mg = stage.querySelector<SVGPathElement>(".jn-mg")!;
        mg.style.strokeDasharray = `${(ML1 - ML0) * MS} ${MTOT * 2}`;
        mg.style.strokeDashoffset = (-ML0 * MS).toFixed(2);
        mi.style.strokeDashoffset = (-ML0 * MS).toFixed(2);
        let activeLabel = -1;
        const NL = [0];
        for (let j = 1; j <= 4; j++) {
          const [tx, ty] = dotAt(j);
          let best = 0, bd = 1e12;
          for (let l = 0; l <= TOT; l += 2) {
            const q = ink.getPointAtLength(l);
            const dd = (q.x - tx) ** 2 + (q.y - ty) ** 2;
            if (dd < bd) { bd = dd; best = l; }
          }
          NL.push(best);
        }
        NL.push(TOT);

        // the road's drawn length at road unit u: constant speed inside each segment between bends
        const lenAtU = (u: number) => {
          const j = Math.min(4, Math.max(0, Math.floor(u)));
          return lerp(NL[j], NL[j + 1], clamp(u - j));
        };
        let SC = 1, vOff = 0;
        const fit = () => {
          const vw = stage.clientWidth, vh = stage.clientHeight;
          SC = Math.min(vw / W, vh / DESIGN_H);
          const FH = vh / SC;
          frame.style.height = `${FH}px`;
          frame.style.transform = `scale(${SC})`;
          frame.style.left = `${(vw - W * SC) / 2}px`;
          vOff = (FH - DESIGN_H) / 2; // taller screens get equal space above and below
        };

        const render = (p: number, t: number) => {
          const u = uOfP(p);
          const len = lenAtU(u);
          ink.style.strokeDashoffset = (TOT - len).toFixed(2);
          // the camera glides down the stairs; every step keeps its node at the anchor when the camera rests on it
          const cs = camS(u);
          world.style.transform = `translate3d(${(shiftAt(cs, (splitRef.current / 100) * W) - cs * DX).toFixed(2)}px,${(vOff - cs * DY).toFixed(2)}px,0)`;
          dots.forEach((d, i) => d.setAttribute("opacity", len >= NL[i + 1] - 0.5 ? "1" : "0"));
          // the small route: its ink follows the big one, the nearest step's name is dark
          mi.style.strokeDasharray = `${(clamp(len - ML0, 0, ML1 - ML0) * MS).toFixed(2)} ${MTOT * 2}`;
          let act = 0, best = 1e9;
          for (let i = 0; i < 4; i++) {
            const d = Math.abs(len - NL[i + 1]);
            if (d < best) { best = d; act = i; }
          }
          if (act !== activeLabel) {
            activeLabel = act;
            mlabs.forEach((l, i) => l.classList.toggle("on", i === act));
          }
          mdots.forEach((d, i) => d.classList.toggle("done", len >= NL[i + 1] - 0.5));

          put(hdr, 1 - sine(seg(u, 0.1, 0.3)));

          beats.forEach((b) => {
            const inT = seg(u, b.uB - WIN - FADE, b.uB - WIN);
            const outT = seg(u, b.uB + WIN, b.uB + WIN + FADE);
            const active = inT > 0 && outT < 1;
            vis(b.wrap, active);
            vis(b.copy, active);
            if (!active) return;
            const m = mOfP(p, b.uB);
            const e = eq(inT);
            const co = Math.min(eq(seg(inT, 0, 0.8)), 1 - seg(outT, 0.15, 1));
            b.wrap.style.opacity = co.toFixed(3);
            b.wrap.style.transform = `scale(${lerp(0.96, 1, e).toFixed(3)})`;
            // copy: rises in just before the card, plays its handwritten line with the card, leaves with it
            const cin = seg(u, b.uB - WIN - FADE, b.uB - WIN + 0.06);
            const co2 = Math.min(eq(seg(cin, 0, 0.5)), 1 - seg(outT, 0, 0.7));
            b.copy.style.opacity = co2.toFixed(3);
            b.h.style.transform = `translate3d(0,${(105 * (1 - eq(seg(cin, 0.1, 0.8)))).toFixed(1)}%,0)`;
            put(b.bd, eq(seg(cin, 0.35, 1)), 0, 10 * (1 - eq(seg(cin, 0.35, 1))));
            // the handwritten line is written while the card starts to play, then underlined twice with the pen
            wipe(b.nm, eq(seg(m, 0.06, 0.24)));
            b.ap.forEach((a, k) => { a.style.strokeDashoffset = (1 - eq(seg(m, 0.24 + 0.07 * k, 0.33 + 0.07 * k))).toFixed(3); });
            parts[b.i].scene(b.sec, m, t);
          });
          put(cl1, eq(seg(u, 4.55, 4.85)), 0, 16 * (1 - eq(seg(u, 4.55, 4.85))));
          put(cl2, eq(seg(u, 4.7, 4.95)), 0, 16 * (1 - eq(seg(u, 4.7, 4.95))));
          vis(cl2, u >= 4.7); // hidden buttons can not take keyboard focus before they appear
        };

        // ---- the lag layer: scroll only sets a target; the shown progress eases toward it ----
        let target = 0, shown = 0, near = true;
        const st = ScrollTrigger.create({
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          invalidateOnRefresh: true,
          onUpdate: (self) => { target = self.progress; },
        });
        const watch = ScrollTrigger.create({
          trigger: track,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => { near = self.isActive; },
        });
        const tick = (_: number, dtMs: number) => {
          if (!near && shown === target) return;
          const dt = Math.min(0.1, dtMs / 1000);
          shown += (target - shown) * (1 - Math.exp(-dt * 7));
          if (Math.abs(target - shown) < 1e-5) shown = target;
          render(shown, performance.now() / 1000);
        };
        gsap.ticker.add(tick);
        redraw.current = () => render(shown, performance.now() / 1000);

        const relayout = () => {
          fit();
          target = shown = st.progress;
          render(shown, 0);
        };
        fit();
        relayout();
        const onRefresh = () => relayout();
        ScrollTrigger.addEventListener("refresh", onRefresh);
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          gsap.ticker.remove(tick);
          redraw.current = () => {};
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          st.kill();
          watch.kill();
        };
      });
    },
    { scope: root },
  );

  /* ----- phones, tablets, reduced motion: the same beats as a list, cards in their finished state ----- */
  useEffect(() => {
    const stack = root.current?.querySelector<HTMLElement>(".jn-stack");
    if (!stack) return;
    const sections = Array.from(stack.querySelectorAll<HTMLElement>(".jn-beat"));
    const apply = () => {
      sections.forEach((sec, i) => {
        const avail = sec.clientWidth;
        const q = refs(sec);
        parts[i].scene(sec, 1, 0);
        q.one("cur").style.opacity = "0";
        wipe(q.one("nm"), 1);
        q.all("ap").forEach((a) => { a.style.strokeDashoffset = "0"; });
        const wrap = q.one("wrap");
        const s = Math.min(1, avail / parts[i].width);
        const h = sec.querySelector<HTMLElement>(".jn-card")!.offsetHeight;
        wrap.style.setProperty("--s", s.toFixed(3));
        wrap.style.marginBottom = `${(h * (s - 1)).toFixed(1)}px`;
      });
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stack);
    document.fonts?.ready.then(apply);
    return () => ro.disconnect();
  }, []);

  return (
    <section ref={root} aria-labelledby="journey-title" className="jn relative">
      {/* Phones, tablets and reduced motion: the same story as a plain list. On desktop it is what screen readers read (title and beats); the live closing buttons are in the route. */}
      <div className="jn-stack">
        <div className="lp-container">
          <Header id="journey-title" />
          <div className="jn-stack-beats">
            {BEATS.map((_, i) => <BeatBlock key={i} i={i} bv={parts[i]} />)}
          </div>
          <div className="jn-stack-closing"><Closing cta={<Ctas />} /></div>
        </div>
      </div>
      {/* Desktop route. The decorative parts are hidden from screen readers (the list above is what they read); the closing buttons stay reachable. Hidden for reduced motion. */}
      <div data-track className="jn-live relative" style={{ height: `${SCREENS * 100}svh` }}>
        <div data-stage className="jn-stage">
          <div className="jn-frame">
            <div className="jn-world">
              <svg aria-hidden className="jn-route" width={WORLD_W} height={WORLD_H} viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}>
                <path className="jn-ghost" d={ROAD} />
                <path className="jn-ink" d={ROAD} />
                <circle className="jn-startdot" cx={AX - LEAD_X} cy={AY} r={3.5} />
                {[1, 2, 3, 4].map((j) => {
                  const [x, y] = dotAt(j);
                  return (
                    <g key={j}>
                      <circle className="jn-node" cx={x} cy={y} r={6} />
                      <circle className="jn-nodedot" cx={x} cy={y} r={3} opacity={0} />
                    </g>
                  );
                })}
                <circle className="jn-node" cx={END[0]} cy={END[1]} r={6} />
              </svg>
              <div aria-hidden>
                <Header />
                {BEATS.map((_, i) => <BeatBlock key={i} i={i} bv={parts[i]} />)}
              </div>
              <Closing cta={<Ctas />} />
            </div>
          </div>
          {/* the small route in the corner: the same staircase with the four steps named on its stairs; on the stage, not the scaled frame */}
          <div aria-hidden className={`jn-mini jn-mini--${map}`} style={{ width: MINI_W + (map === "beside" ? 56 : 0), height: MINI_H + (map === "top" ? 20 : 0) }}>
            <svg width={MINI_W} height={MINI_H} viewBox={`-3 -3 ${MINI_W} ${MINI_H}`} className="jn-mini-svg" style={{ top: map === "top" ? 20 : 0 }}>
              <path className="jn-mg" d={MINI} />
              <path className="jn-mi" d={MINI} />
              {[1, 2, 3, 4].map((j) => {
                const [x, y] = dotAt(j);
                return <circle key={j} className="jn-md" r={2.5} cx={mx(x).toFixed(2)} cy={my(y).toFixed(2)} />;
              })}
            </svg>
            {BEATS.map((b, i) => {
              const j = i + 1;
              const name = b.name === "Track and rebook" ? "Track" : b.name;
              const [dx, dy] = dotAt(j);
              // beside: right of the corner, just under it. on top: sitting on the tread that leads into the corner
              const pos = map === "beside"
                ? { left: mx(dx) + 10 + 3, top: my(dy) + 3 + 1 }
                : { left: mx(j === 1 ? MOX : nodeX(j - 1) + R) + 6 + 3, top: 20 + my(nodeY(j)) + 3 - 19 };
              return <div key={b.key} className="jn-ml" style={{ left: Math.round(pos.left), top: Math.round(pos.top) }}>{name}</div>;
            })}
          </div>
          {/* TEMPORARY: compare the two options, then delete */}
          <div className="jn-cmp">
            <span>Line</span>
            {SPLITS.map((v) => <button key={v} aria-pressed={split === v} onClick={() => setSplit(v)}>{v} / {100 - v}</button>)}
            <i />
            <span>Names</span>
            {(["beside", "top"] as const).map((v) => <button key={v} aria-pressed={map === v} onClick={() => setMap(v)}>{v === "beside" ? "Beside" : "On top"}</button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
