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
// anchor jump can never leave anything half-moved. Per step: the camera holds on the step while the ink draws
// without a pause from its dot down the drop and along the tread to the next dot, and the card plays over that same
// stretch (one shared progress, so both finish together); then the camera slides to the next step. Nothing fades.
// Only transform and opacity change per frame, plus stroke-dashoffset, clip-path on the handwritten line, and the
// card's own text.
//
// Phones, tablets under 1180px and reduced motion: no pin, the same four beats as a plain list with every card in
// its finished state. On desktop that list is what screen readers read; the animated route is aria-hidden.
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { clamp, eq, lerp, put, refs, seg, vis, wipe } from "./anim";
import { PARTS as parts } from "./beats";
import { BEATS } from "./content";
import { BeatBlock, Closing, Header } from "./JourneyWorld";
import { HDR_TOP, JOURNEY_DESKTOP, driftTitle } from "./JourneyHeader";
import { cornerCCW, cornerCW, cornerGeom, cornerMid } from "../squircle";
import { BEAT_U, clockOfP, titleDriftOfP } from "./timeline";
import "./journey.css";

const SCREENS = 12.4; // scroll length of the whole route, in screen heights: about 2.4 per step, the same for every step
// the animated route needs room: below this (tablets, short windows, reduced motion) the same story is a plain list
const DESKTOP = JOURNEY_DESKTOP;
const W = 1280; // the design space: the whole scene is laid out in 1280 x 720 px and scaled to fit the screen
const DESIGN_H = 720;
// the staircase, in world px. Step j has its node N_j at (AX + j*DX, AY + j*DY); the camera keeps the current node at
// the anchor (AX, AY) of the 1280 x 720 screen. Every corner is an Apple-style smoothed corner (60%, see ../squircle.ts), so
// nothing is ever sharp and the line, the cards and the buttons share one kind of curve.
const AX = 640, AY = 36; // where the current node sits on screen
const DX = 800, DY = 586; // one step: run right, then drop
const R = 100; // corner radius; with 60% smoothing a corner reaches P = 1.6 R along each edge
const G = cornerGeom(R);
const P = G.p;
const Y0 = 412; // where the road starts: a dot just under the title, on its centre line (the road has no tread before the first drop)
const COPY_W = 250;
const CARD_GAP = 40; // clear space between the line and a card (or the copy)
// a card hugs its stair's bend: CARD_GAP from the riser on the left and CARD_GAP above the lower tread, so its bottom-left corner
// (footprint 1.6 * (R - CARD_GAP), css) runs parallel to the line's corner. The copy shares the card's centre line.
const WORLD_W = AX + 5 * DX + 1400, WORLD_H = AY + 5 * DY + 800;
const nodeX = (j: number) => AX + j * DX;
const nodeY = (j: number) => AY + j * DY;
const MID = cornerMid(G);
/** where beat j's node dot sits: the middle of the corner at the top of its drop */
const dotAt = (j: number): [number, number] => [nodeX(j) - P + MID[0], nodeY(j) + MID[1]];

function stairD(k = 1, ox = 0, oy = 0) {
  const f = (x: number, y: number) => `${((x - ox) * k).toFixed(2)} ${((y - oy) * k).toFixed(2)}`;
  const cw = cornerCW(G, k), ccw = cornerCCW(G, k);
  let d = `M${f(nodeX(0), Y0)}`;
  for (let j = 0; j <= 4; j++) {
    const vx = nodeX(j), vy = nodeY(j), by = nodeY(j + 1);
    // right then down (clockwise corner), drop, then down and right (counter-clockwise corner); the first drop starts at the title's dot
    d += `${j === 0 ? "" : ` L${f(vx - P, vy)} ${cw}`} L${f(vx, by - P)} ${ccw}`;
  }
  return `${d} L${f(nodeX(5), nodeY(5))}`;
}
const ROAD = stairD();
const END: [number, number] = [nodeX(5), nodeY(5)];

// the small route in the top right corner: four stairs only (the risers under steps 1 to 4), each named. It is the same
// path as the big one, drawn from the foot of the title's riser to the bottom of the fourth riser (dash window below).
const MK = 0.045, MOX = AX + P, MOY = AY + DY; // mini px per world px, and the world point at the mini's (0,0)
const MINI_W = Math.ceil((4 * DX - P) * MK) + 6, MINI_H = Math.ceil((4 * DY - P) * MK) + 6;
const MINI = stairD(MK, MOX, MOY);
const mx = (x: number) => (x - MOX) * MK, my = (y: number) => (y - MOY) * MK;
const SPINE = 0.35 * W; // where the vertical line sits across the screen (owner, Dec 3: 35 / 65): copy left of it, card right


/** Composition: while the camera rests on a step, the vertical line sits at 35% of the screen width (owner, Dec 3), the same
 *  shift for every step, eased between steps with the camera. The title (start) and the closing line (end) rest unshifted. */
const shiftAt = (cs: number) => {
  const j = Math.min(4, Math.floor(cs));
  return lerp(j === 0 ? 0 : SPINE - AX, j === 4 ? 0 : SPINE - AX, cs - j);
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
        const mini = stage.querySelector<HTMLElement>(".jn-mini")!;
        const mi = stage.querySelector<SVGPathElement>(".jn-mi")!;
        const mdots = Array.from(stage.querySelectorAll<SVGCircleElement>(".jn-md"));
        const mlabs = Array.from(stage.querySelectorAll<HTMLElement>(".jn-ml"));

        const beats = BEAT_U.map((uB, i) => {
          const sec = world.querySelectorAll<HTMLElement>(".jn-beat")[i];
          const q = refs(sec);
          const o = { uB, i, sec, wrap: q.one("wrap"), copy: q.one("copy"), num: q.one("num"), h: q.one("h"), bd: q.one("bd"), nm: q.one("nm"), ap: q.all("ap") };
          const nx = nodeX(uB);
          // the card sits right of the drop, the copy left of it; both are fixed to their step
          const place = () => {
            const cy = nodeY(uB + 1) - CARD_GAP - o.wrap.offsetHeight / 2; // measured, so a late font can not leave a gap
            o.wrap.style.left = `${nx + CARD_GAP}px`;
            o.wrap.style.top = `${cy}px`;
            o.copy.style.left = `${nx - CARD_GAP - COPY_W}px`;
            o.copy.style.top = `${cy}px`;
          };
          place();
          return { ...o, place };
        });
        // the title waits on step 0 (camera at rest), centred above the road's first dot. Its words are lit by the problem scene's opening
        // disc (problem/StatementWheel.tsx draws the same block, in the same place, held on screen); this copy takes over the moment the
        // stage sticks, so the hand-over is exact: same markup, same box. Until then it stays hidden.
        hdr.style.top = HDR_TOP + "px";
        const enterNow = () => clamp(1 - track.getBoundingClientRect().top / window.innerHeight); // 0 as the section's top reaches the screen's bottom, 1 when it sticks
        closing.style.left = `${nodeX(5) - AX}px`;
        closing.style.top = `${nodeY(5) - AY + 290}px`;

        // lengths along the line: total, and at each beat's node (found on the line itself, so the nodes are exact)
        const TOT = ink.getTotalLength();
        // length along the big line at a world point (the nearest point on it)
        const findLen = (tx: number, ty: number) => {
          let best = 0, bd = 1e12;
          for (let l = 0; l <= TOT; l += 2) {
            const q = ink.getPointAtLength(l);
            const dd = (q.x - tx) ** 2 + (q.y - ty) ** 2;
            if (dd < bd) { bd = dd; best = l; }
          }
          return best;
        };
        const ML0 = findLen(nodeX(0) + P, nodeY(1)); // where the small route starts (foot of the title's drop)
        const ML1 = findLen(nodeX(4), nodeY(5) - P); // and where it ends (bottom of the fourth drop)
        const MTOT = mi.getTotalLength();
        const MS = MTOT / TOT; // mini length per world length
        const mg = stage.querySelector<SVGPathElement>(".jn-mg")!;
        mg.style.strokeDasharray = `${(ML1 - ML0) * MS} ${MTOT * 2}`;
        mg.style.strokeDashoffset = (-ML0 * MS).toFixed(2);
        mi.style.strokeDashoffset = (-ML0 * MS).toFixed(2);
        let activeLabel = -1;
        const NL = [0];
        for (let j = 1; j <= 4; j++) NL.push(findLen(...dotAt(j)));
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
          const { u, cs, m: plays, cl } = clockOfP(p);
          const len = lenAtU(u);
          // the road is only drawn from the first step on: the title screen has no line (owner, Dec 4); the part before dot 1 stays hidden
          ink.style.strokeDasharray = `0 ${NL[1]} ${Math.max(0, len - NL[1]).toFixed(2)} ${TOT * 2}`;
          // the camera glides down the stairs; every step keeps its node at the anchor when the camera rests on it
          world.style.transform = `translate3d(${(shiftAt(cs) - cs * DX).toFixed(2)}px,${(vOff - cs * DY).toFixed(2)}px,0)`;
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

          // the small route belongs to the steps: it is not there on the title screen and comes in as the camera reaches Find (owner, Dec 4)
          mini.style.opacity = eq(seg(cs, 0.65, 1)).toFixed(3);

          // nothing fades: the title, the cards and the copy sit in the world and leave with the camera
          driftTitle(hdr, titleDriftOfP(p));
          vis(hdr, cs < 1.05 && enterT >= 1); // on only once the stage has stuck: before that the held copy in the problem scene shows

          beats.forEach((b) => {
            const active = Math.abs(cs - b.uB) < 1.05; // on screen, or about to slide in / just slid out
            vis(b.wrap, active);
            vis(b.copy, active);
            if (!active) return;
            const m = plays[b.i];
            // once the camera has all but reached the next step, the last sliver of this card at the top edge goes quietly
            b.wrap.style.opacity = (1 - eq(seg(cs, b.uB + 0.86, b.uB + 0.99))).toFixed(3);
            b.wrap.style.transform = "none";
            // the copy is already there when the camera arrives; only its handwritten line is written, with the card
            b.copy.style.opacity = "1";
            b.h.style.transform = "none";
            put(b.bd, 1);
            wipe(b.nm, eq(seg(m, 0.06, 0.24)));
            b.ap.forEach((a, k) => { a.style.strokeDashoffset = (1 - eq(seg(m, 0.24 + 0.07 * k, 0.33 + 0.07 * k))).toFixed(3); });
            parts[b.i].scene(b.sec, m, t);
          });
          put(cl1, eq(seg(cl, 0, 0.6)), 0, 16 * (1 - eq(seg(cl, 0, 0.6))));
          put(cl2, eq(seg(cl, 0.3, 1)), 0, 16 * (1 - eq(seg(cl, 0.3, 1))));
          vis(cl2, cl > 0.3); // hidden buttons can not take keyboard focus before they appear
        };

        // ---- the lag layer: scroll only sets a target; the shown progress eases toward it ----
        let target = 0, shown = 0, near = true, enterT = enterNow();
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
          enterT = enterNow();
          track.style.visibility = enterT >= 1 ? "visible" : "hidden"; // pinned or past: the stage is on; before that the problem scene's circle owns the screen
          if (enterT < 1) shown = target; // not pinned yet (arriving, or scrolled back up past it): no lag, so a stale deep state can never show under the held title
          if (!near && shown === target) return;
          const dt = Math.min(0.1, dtMs / 1000);
          shown += (target - shown) * (1 - Math.exp(-dt * 7));
          if (Math.abs(target - shown) < 1e-5) shown = target;
          render(shown, performance.now() / 1000);
        };
        gsap.ticker.add(tick);

        const relayout = () => {
          fit();
          beats.forEach((b) => b.place());
          target = shown = st.progress;
          enterT = enterNow();
          track.style.visibility = enterT >= 1 ? "visible" : "hidden";
          render(shown, 0);
        };
        fit();
        relayout();
        const onRefresh = () => relayout();
        ScrollTrigger.addEventListener("refresh", onRefresh);
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          gsap.ticker.remove(tick);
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
                {/* the road only exists from the first step's dot on (owner, Dec 4): everything left of dot 1 is cut away */}
                <clipPath id="jn-from-dot1"><rect x={dotAt(1)[0]} y={0} width={WORLD_W} height={WORLD_H} /></clipPath>
                <path className="jn-ghost" d={ROAD} clipPath="url(#jn-from-dot1)" />
                <path className="jn-ink" d={ROAD} />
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
          <div aria-hidden className="jn-mini" style={{ width: MINI_W + 56, height: MINI_H }}>
            <svg width={MINI_W} height={MINI_H} viewBox={`-3 -3 ${MINI_W} ${MINI_H}`} className="jn-mini-svg">
              <path className="jn-mg" d={MINI} />
              <path className="jn-mi" d={MINI} />
              {[1, 2, 3, 4].map((j) => {
                const [x, y] = dotAt(j);
                return <circle key={j} className="jn-md" r={2.5} cx={mx(x).toFixed(2)} cy={my(y).toFixed(2)} />;
              })}
            </svg>
            {BEATS.map((b, i) => {
              const [dx, dy] = dotAt(i + 1);
              // each name sits right of its corner, just under it
              return <div key={b.key} className="jn-ml" style={{ left: Math.round(mx(dx) + 13), top: Math.round(my(dy) + 4) }}>{b.name === "Track and rebook" ? "Track" : b.name}</div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
