"use client";

// The whole campaign, told as one route. Owner picked direction D, "Snake" (Dec 2026): an S-shaped road that draws
// itself down the page (no pen, no pointer: the road is the only thing that moves), four beats (Find, Reach out,
// Agree, Track and rebook), each docking at a bend with a big faint number behind it. Light section.
//
// How it moves (docs/ANIMATION_GUIDE.md recipe 8): a tall track with a position:sticky stage (not a GSAP pin, which
// fights Lenis) and ONE ScrollTrigger that only sets a target progress. A ticker eases the shown progress toward it.
// render(p) is a pure function of the shown progress (timeline.ts has the one clock), so a resize, a late font or an
// anchor jump can never leave anything half-moved. The road NEVER stops (owner, Dec 3): it only slows around a bend
// while that beat's card plays, then speeds up to the next. A card appears just before its bend, plays while the road
// passes it (drifting gently, hung from the screen), and leaves as the next one arrives, so every card's animation
// ends exactly when the next beat begins. Only transform and opacity change per frame, plus stroke-dashoffset,
// clip-path on the handwritten line, and the card's own text.
//
// Phones, tablets under 1180px and reduced motion: no pin, the same four beats as a plain list with every card in
// its finished state. On desktop that list is what screen readers read; the animated route is aria-hidden.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { clamp, eq, lerp, put, refs, seg, sine, vis, wipe } from "./anim";
import { resolve } from "./beats";
import { BEATS } from "./content";
import { BeatBlock, Closing, Header } from "./JourneyWorld";
import { Switcher } from "./Switcher";
import { BEAT_U, FADE, WIN, mOfP, uOfP } from "./timeline";
import { DEFAULTS, lookOf, readVariants, variantKey, type Variants } from "./variants";
import "./journey.css";

const SCREENS = 11; // scroll length of the whole route, in screen heights (the problem scene is about 8.8)
// the animated route needs room: below this (tablets, short windows, reduced motion) the same story is a plain list
const DESKTOP = "(min-width: 1180px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const W = 1280; // the design space: the whole scene is laid out in 1280 x 720 px and scaled to fit the screen
const DESIGN_H = 720;
const SIDES = [1, -1, 1, -1] as const; // which side of the road each bend is on (+1: right, so the card sits left of it)
const CARD_RIGHT = 936; // right edge of a card that sits left of its bend
const CARD_LEFT = 344; // left edge of a card that sits right of its bend

/* ---------- geometry (world = 1280 x 4560 design px) ---------- */
const MID = 640, LX = 150, RX = 1130, Y0 = 372;
const YB = [1072, 1832, 2592, 3352];
const Y5 = 4052;
const NODES: Array<[number, number]> = [[MID, Y0], [RX, YB[0]], [LX, YB[1]], [RX, YB[2]], [LX, YB[3]], [MID, Y5]];

function pathD(k = 1, ox = 0, oy = 0) {
  const f = (x: number, y: number) => `${((x - ox) * k).toFixed(2)} ${((y - oy) * k).toFixed(2)}`;
  let d = `M${f(...NODES[0])}`;
  for (let i = 0; i < 5; i++) {
    const a = NODES[i], b = NODES[i + 1], dy = b[1] - a[1];
    d += ` C${f(a[0], a[1] + 0.5 * dy)} ${f(b[0], b[1] - 0.5 * dy)} ${f(b[0], b[1])}`;
  }
  return d;
}
const ROAD = pathD();

// the small route in the top right corner: the same road, scaled, with the four bends named
const MK = 0.045, MOX = LX - 6, MOY = Y0;
const MINI_W = Math.ceil((RX - LX + 12) * MK), MINI_H = Math.ceil((Y5 - Y0) * MK);
const MINI = pathD(MK, MOX, MOY);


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
  const [v, setV] = useState<Variants>(DEFAULTS);
  // TEMPORARY (comparison switcher): read the picks from the URL after hydration so server and client markup match
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setV(readVariants(window.location.search)); }, []);
  const parts = useMemo(() => resolve(v), [v]);
  const key = variantKey(v);
  const change = (next: Variants) => {
    setV(next);
    const q = new URLSearchParams(window.location.search);
    (Object.keys(next) as (keyof Variants)[]).forEach((k) => q.set(k, next[k]));
    window.history.replaceState(null, "", `?${q.toString()}${window.location.hash}`);
  };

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
          const side = SIDES[i];
          const y = YB[i];
          const width = parts[i].width;
          const cardX = side > 0 ? CARD_RIGHT - width : CARD_LEFT;
          const copyX = side > 0 ? 64 : CARD_LEFT + width + 36;
          const o = { uB, i, sec, y, side, strike: parts[i].strike, wrap: q.one("wrap"), copy: q.one("copy"), num: q.one("num"), h: q.one("h"), bd: q.one("bd"), nm: q.one("nm"), stl: q.one("stl") };
          o.wrap.style.left = `${cardX}px`;
          o.wrap.style.top = `${y}px`;
          o.wrap.style.transformOrigin = side > 0 ? "100% 50%" : "0% 50%";
          o.copy.style.left = `${copyX}px`;
          o.copy.style.top = `${y}px`;
          o.num.style.left = `${copyX + 150 + (side > 0 ? -50 : 50)}px`; // behind the copy column, pushed away from the card
          o.num.style.top = `${y}px`;
          return o;
        });
        closing.style.top = `${Y5 + 40}px`;

        // lengths along the road: total, and at each bend (prefix paths measured separately, so the bends are exact)
        const TOT = ink.getTotalLength();
        ink.style.strokeDasharray = `${TOT} ${TOT}`;
        const NL = [0];
        {
          const svg = ink.ownerSVGElement!;
          for (let i = 1; i <= 5; i++) {
            const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
            let d = `M${NODES[0][0]} ${NODES[0][1]}`;
            for (let j = 0; j < i; j++) {
              const a = NODES[j], b = NODES[j + 1], dy = b[1] - a[1];
              d += ` C${a[0]} ${a[1] + 0.5 * dy} ${b[0]} ${b[1] - 0.5 * dy} ${b[0]} ${b[1]}`;
            }
            p.setAttribute("d", d);
            p.style.visibility = "hidden";
            svg.appendChild(p);
            NL.push(p.getTotalLength());
            p.remove();
          }
        }
        const MTOT = mi.getTotalLength();
        mi.style.strokeDasharray = `${MTOT} ${MTOT}`;

        // the road's drawn length at road unit u: constant speed inside each segment between bends
        const lenAtU = (u: number) => {
          const j = Math.min(4, Math.max(0, Math.floor(u)));
          return lerp(NL[j], NL[j + 1], clamp(u - j));
        };
        // where on screen the road's tip sits (47% down, a little lower at the start, a little higher at the end)
        const camFrac = (len: number) => 0.47 + 0.13 * (1 - eq(seg(len, NL[0], NL[1]))) - 0.11 * sine(seg(len, NL[4], NL[5]));

        let SC = 1, FH = DESIGN_H;
        const fit = () => {
          const vw = stage.clientWidth, vh = stage.clientHeight;
          SC = Math.min(vw / W, vh / DESIGN_H);
          FH = vh / SC;
          frame.style.height = `${FH}px`;
          frame.style.transform = `scale(${SC})`;
          frame.style.left = `${(vw - W * SC) / 2}px`;
        };

        let activeLabel = -1;
        const render = (p: number, t: number) => {
          const u = uOfP(p);
          const len = lenAtU(u);
          const pt = ink.getPointAtLength(len);
          ink.style.strokeDashoffset = (TOT - len).toFixed(2);
          // camera: the road's tip stays near the middle of the screen
          const camY = pt.y - camFrac(len) * FH;
          const camX = (pt.x - MID) * 0.06;
          world.style.transform = `translate3d(${(-camX).toFixed(2)}px,${(-camY).toFixed(2)}px,0)`;
          dots.forEach((d, i) => d.setAttribute("opacity", len >= NL[i + 1] - 0.5 ? "1" : "0"));
          // the small route
          mi.style.strokeDashoffset = (MTOT * (1 - len / TOT)).toFixed(2);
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

          put(hdr, 1 - sine(seg(u, 0.12, 0.42)));

          beats.forEach((b) => {
            const inT = seg(u, b.uB - WIN - FADE, b.uB - WIN);
            const outT = seg(u, b.uB + WIN, b.uB + WIN + FADE);
            const active = inT > 0 && outT < 1;
            vis(b.wrap, active);
            vis(b.copy, active);
            vis(b.num, active);
            if (!active) return;
            const m = mOfP(p, b.uB);
            const e = eq(inT), x = sine(outT);
            // the card hangs from the screen and drifts gently with the road: 62% of the world's own motion is cancelled
            const drift = (pt.y - b.y) * 0.62;
            const co = Math.min(eq(seg(inT, 0, 0.8)), 1 - seg(outT, 0.15, 1));
            b.wrap.style.opacity = co.toFixed(3);
            b.wrap.style.transform = `translate3d(${(b.side * (1 - e) * 40 - b.side * x * 40).toFixed(1)}px,${drift.toFixed(1)}px,0) scale(${lerp(0.96, 1, e).toFixed(3)})`;
            // copy: rises in just before the card, plays its handwritten line with the card, leaves with it
            const cin = seg(u, b.uB - WIN - FADE, b.uB - WIN + 0.06);
            const co2 = Math.min(eq(seg(cin, 0, 0.5)), 1 - seg(outT, 0, 0.7));
            b.copy.style.opacity = co2.toFixed(3);
            b.copy.style.transform = `translate3d(0,${drift.toFixed(1)}px,0)`;
            b.h.style.transform = `translate3d(0,${(105 * (1 - eq(seg(cin, 0.1, 0.8)))).toFixed(1)}%,0)`;
            put(b.bd, eq(seg(cin, 0.35, 1)), 0, 10 * (1 - eq(seg(cin, 0.35, 1))));
            // "No more: ..." is written while the card starts to play, then struck out when the card has done its job
            wipe(b.nm, eq(seg(m, 0.04, 0.2)));
            b.stl.style.transform = `scaleX(${eq(seg(m, b.strike, b.strike + 0.07)).toFixed(3)})`;
            // the big faint numeral: a quiet layer of depth, moves a little less than the card
            put(b.num, co2, 0, drift * 0.7);
            parts[b.i].scene(b.sec, m, t);
          });
          put(cl1, eq(seg(u, 4.7, 4.95)), 0, 16 * (1 - eq(seg(u, 4.7, 4.95))));
          put(cl2, eq(seg(u, 4.82, 5.05)), 0, 16 * (1 - eq(seg(u, 4.82, 5.05))));
          vis(cl2, u >= 4.82); // hidden buttons can not take keyboard focus before they appear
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
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          st.kill();
          watch.kill();
        };
      });
    },
    { scope: root, dependencies: [key], revertOnUpdate: true },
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
        q.one("stl").style.transform = "scaleX(1)";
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
  }, [parts]);

  return (
    <section ref={root} aria-labelledby="journey-title" className="jn relative">
      {/* Phones, tablets and reduced motion: the same story as a plain list. On desktop it is what screen readers read (title and beats); the live closing buttons are in the route. */}
      <div className="jn-stack">
        <div className="lp-container">
          <Header id="journey-title" />
          <div className="jn-stack-beats">
            {BEATS.map((_, i) => <BeatBlock key={`${key}${i}`} i={i} bv={parts[i]} look={lookOf(v, i)} />)}
          </div>
          <div className="jn-stack-closing"><Closing cta={<Ctas />} /></div>
        </div>
      </div>
      {/* Desktop route. The decorative parts are hidden from screen readers (the list above is what they read); the closing buttons stay reachable. Hidden for reduced motion. */}
      <div data-track className="jn-live relative" style={{ height: `${SCREENS * 100}svh` }}>
        <div data-stage className="jn-stage">
          <div className="jn-frame">
            <div className="jn-world">
              <svg aria-hidden className="jn-route" width={W} height={4560} viewBox={`0 0 ${W} 4560`}>
                <path className="jn-ghost" d={ROAD} />
                <path className="jn-ink" d={ROAD} />
                {NODES.slice(1, 5).map(([x, y], i) => (
                  <g key={i}>
                    <circle className="jn-node" cx={x} cy={y} r={6} />
                    <circle className="jn-nodedot" cx={x} cy={y} r={3} opacity={0} />
                  </g>
                ))}
              </svg>
              <div aria-hidden>
                <Header />
                {BEATS.map((_, i) => <BeatBlock key={`${key}${i}`} i={i} bv={parts[i]} look={lookOf(v, i)} />)}
              </div>
              <Closing cta={<Ctas />} />
            </div>
          </div>
          {/* the small route in the corner: the same road, with the four bends named; on the stage, not the scaled frame */}
          <div aria-hidden className="jn-mini" style={{ width: MINI_W + 8 + 56, height: MINI_H }}>
            <svg width={MINI_W} height={MINI_H} viewBox={`0 0 ${MINI_W} ${MINI_H}`} className="jn-mini-svg">
              <path className="jn-mg" d={MINI} />
              <path className="jn-mi" d={MINI} />
              {NODES.slice(1, 5).map(([x, y], i) => (
                <circle key={i} className="jn-md" r={3.5} cx={((x - MOX) * MK).toFixed(2)} cy={((y - MOY) * MK).toFixed(2)} />
              ))}
            </svg>
            {BEATS.map((b, i) => (
              <div key={b.key} className="jn-ml" style={{ top: `${((NODES[i + 1][1] - MOY) * MK).toFixed(1)}px` }}>{b.name === "Track and rebook" ? "Track" : b.name}</div>
            ))}
          </div>
        </div>
      </div>
      <Switcher v={v} onChange={change} />
    </section>
  );
}
