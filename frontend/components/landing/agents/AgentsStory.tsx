"use client";

// "Use ReachAI from the AI you already use", version A (the default): the layered image slider from Osmo
// (osmo.supply/demo/layered-image-slider), kept as close to the original as a scroll-driven, dark page allows.
//
// What makes the original premium, and what this keeps: the photograph IS the design (full bleed, a real subject); ONE centred word and
// nothing else competing with it; ONE small card in front that holds a second picture and slides at its own rate (the depth); tiny,
// quiet chrome (a counter, one line of promise). Everything moves from ONE progress value c (0 to 3) through ONE easing,
// cubic-bezier(.625, .05, 0, 1): the photos crossfade, the words slide by offset x half the width with the neighbours at 40%, the card's
// panels slide by offset x the card's width. Here the card's "picture" is the product moment of the step (Moments.tsx), typed on the clock.
//
// The stage is a sticky panel inside a tall track (no ScrollTrigger pin). ONE scroll clock s (screens since the stage pinned) feeds a pure
// render(s), drawn in the GSAP ticker right after Lenis. While the stage scrolls in (s from -1 to 0) the wire from the road above is drawn
// into it and lands on the top of "Connect"; the letter it touches lights first and the light spreads outwards through the word.
// The stage is a 1280 x 720 design space scaled by --k; the photos fill the whole screen. Phones, tablets under 1180px and reduced motion
// get the plain stack (parts.tsx); on desktop that stack is what screen readers read. The sticky-steps version is AgentsSteps.tsx.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { AX, N, PHOTOS, STEPS, STEP_COPY, pad } from "./content";
import { Moment } from "./Moments";
import { AgentsStack, StartButton, collectBlocks, osmo, playBlocks, sm } from "./parts";
import "./agents.css";

const W = 1280;
const FS = 112;                                   // the word's size on the design canvas (.ax-t)
const STEP = W / 2;                               // a neighbouring word sits half the width away (Osmo)
const NEIGHBOUR = 0.4;                            // and at 40% (Osmo)
const CARD_W = 296;                               // the card's panels slide by its own width (.ax-card)

/** where each step starts, in screens of scroll since the stage pinned; the story ends at S_END and the stage lets go */
const B = [0, 1.7, 3.4, 5.1];
const CL = [1.2, 1.2, 1.5, 1.3];                  // how long each step's moment plays, in screens
const LEAD = 0.15;                                // it starts this long BEFORE the step's middle, so each panel slides in carrying its first line
const S_END = 6.7;
const HALF = 0.3;                                 // half the length of a slide, in screens

// the wire lands on the top of the letter nearest the middle of "Connect": X_H is the height of a lower-case letter above the baseline
const X_H = 0.5;
const PLUG_AT = 0.6;                              // the word is this far down the screen at the moment of contact
const DIM = [92, 90, 85], INK = [241, 238, 230];
const mixc = (t: number) => `rgb(${DIM.map((d, i) => Math.round(d + (INK[i] - d) * t)).join(",")})`;

export function AgentsStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const wire = stage.querySelector<SVGPathElement>("[data-wire]")!;
        const bgs = Array.from(stage.querySelectorAll<HTMLElement>("[data-bg]"));
        const titles = Array.from(stage.querySelectorAll<HTMLElement>("[data-title]"));
        const word0 = titles[0].querySelector<HTMLElement>("[data-word]")!;
        const letters = Array.from(word0.querySelectorAll<HTMLElement>("[data-l]"));
        const probe = word0.querySelector<HTMLElement>("[data-probe]")!;
        const chrome = Array.from(stage.querySelectorAll<HTMLElement>("[data-chrome]"));
        const nums = Array.from(stage.querySelectorAll<HTMLElement>("[data-cn]"));
        const fill = stage.querySelector<HTMLElement>("[data-fill]")!;
        const panels = Array.from(stage.querySelectorAll<HTMLElement>("[data-panel]"));
        const blocks = panels.map(collectBlocks);
        const lines = Array.from(stage.querySelectorAll<HTMLElement>("[data-line]"));
        const go = stage.querySelector<HTMLElement>("[data-go]")!;

        let SC = 1, vh = 0, kc = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const setTrack = () => { track.style.height = `${vhNow() * (1 + S_END)}px`; };

        // ---------- measuring: where the wire must land ----------
        let wireTop = 0, slope = 1, sC = -0.3;
        const measure = () => {
          vh = vhNow();
          SC = Math.min(stage.clientWidth / W, stage.clientHeight / 720);
          stage.style.setProperty("--k", SC.toFixed(4));
          // the letter nearest the middle of the word takes the wire; the word moves a few px so that letter stands on the centre line
          word0.style.transform = "";
          const mid = word0.offsetWidth / 2;
          // letters are measured inside the word (their offsetParent is the line around it)
          const cx = (l: HTMLElement) => l.offsetLeft - word0.offsetLeft + l.offsetWidth / 2;
          kc = letters.reduce((best, l, k) => (Math.abs(cx(l) - mid) < Math.abs(cx(letters[best]) - mid) ? k : best), 0);
          word0.style.transform = `translateX(${(mid - cx(letters[kc])).toFixed(1)}px)`;
          const sr = stage.getBoundingClientRect(), pr = probe.getBoundingClientRect();
          const sw = stage.clientWidth;
          wireTop = pr.bottom - sr.top - X_H * FS * SC;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${sw} ${stage.clientHeight}`);
          wire.setAttribute("d", `M${sw / 2} 0V${wireTop.toFixed(2)}`);
          wire.style.strokeWidth = `${Math.max(1.5, 2.5 * SC).toFixed(2)}px`;
          const rC = (1 - PLUG_AT) * vh + wireTop;            // px the stage has scrolled in when the wire's head reaches the letter
          slope = wireTop / rC;
          sC = rC / vh - 1;                                   // the same moment, as a value of s
        };

        const render = (s: number) => {
          // ONE progress value, as in the slider: it moves 0 to 3, one whole step at a time, each through the same easing
          let c = 0;
          for (let j = 1; j < N; j++) c += osmo(seg(s, B[j] - HALF, B[j] + HALF));

          // the wire: drawn into the stage while it scrolls in, then taken back up as the first word slides away
          const r = vh * (1 + Math.min(s, 0));
          const drawn = clamp(r * slope, 0, wireTop) * (1 - sm(seg(c, 0, 0.4)));
          wire.style.strokeDasharray = `${drawn.toFixed(2)} ${(wireTop + 20).toFixed(2)}`;

          // the photos: the first one comes up as the power arrives; each later one fades in over the one before (painter's order)
          const al = bgs.map((_, i) => (i === 0 ? sm(seg(s, sC, sC + 0.5)) : osmo(seg(s, B[i] - HALF, B[i] + HALF))));
          bgs.forEach((bg, i) => {
            const covered = al.slice(i + 1).some((x) => x >= 0.999);
            const on = al[i] > 0.001 && !covered;
            bg.style.opacity = on ? al[i].toFixed(3) : "0";
            bg.style.transform = `scale(${(1.06 - 0.06 * al[i]).toFixed(4)})`;   // a slow settle, as in the slider's image layer
            vis(bg, on);
          });

          // the chrome, the card and the neighbouring words appear once the word is lit
          const gate = sm(seg(s, sC + 0.3, sC + 0.75));
          chrome.forEach((e) => { e.style.opacity = gate.toFixed(3); vis(e, gate > 0.002); });
          nums.forEach((n, i) => {
            const v = i - c;
            n.style.transform = `translateY(${(v * 100).toFixed(1)}%)`;
            n.style.opacity = (1 - Math.min(1, Math.abs(v))).toFixed(3);
          });
          fill.style.transform = `scaleX(${((c + 1) / N).toFixed(4)})`;

          // the words: x = offset x half the width, the active one at 1, its neighbours at 0.4, two away nothing (no wrap-around)
          titles.forEach((t, i) => {
            const d = i - c, ad = Math.abs(d);
            const o = (ad <= 1 ? 1 - (1 - NEIGHBOUR) * ad : NEIGHBOUR * clamp(2 - ad)) * (i === 0 ? 1 : gate);
            t.style.transform = `translate3d(${(d * STEP).toFixed(1)}px,0,0)`;
            t.style.opacity = o.toFixed(3);
            vis(t, o > 0.005);
          });
          // "Connect": the touched letter lights, then the light spreads outwards
          const tl = sm(seg(s, sC, sC + 0.1)), q = seg(s, sC + 0.04, sC + 0.5);
          const far = Math.max(kc, letters.length - 1 - kc);
          letters.forEach((l, k) => {
            const d0 = (Math.abs(k - kc) / far) * 0.6;
            l.style.color = mixc(k === kc ? tl : sm(seg(q, d0, d0 + 0.4)));
          });

          // the card: one panel per step, sliding by the card's width (the second, faster layer); its moment plays on the clock
          panels.forEach((p, j) => {
            const d = j - c;
            p.style.transform = `translate3d(${(d * CARD_W).toFixed(1)}px,0,0)`;
            const on = Math.abs(d) < 1;
            vis(p, on);
            if (on) playBlocks(blocks[j], clamp((s - (j === 0 ? 0 : B[j] - LEAD)) / CL[j]));
          });

          // the step's sentence (bottom left) crossfades; Start free comes up on the last step
          lines.forEach((ln, j) => {
            const o = clamp(1 - Math.abs(j - c) * 2.5);
            ln.style.opacity = o.toFixed(3);
            ln.style.transform = `translate3d(0,${((j - c) * 12).toFixed(1)}px,0)`;
            vis(ln, o > 0.002);
          });
          const g = sm(seg(c, 2.6, 3)) * gate;
          go.style.opacity = g.toFixed(3);
          go.style.pointerEvents = g > 0.5 ? "auto" : "none";
          vis(go, g > 0.002);
        };

        // ---------- the clock ----------
        let last = NaN;
        const tick = () => {
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, S_END + 1.3);
          if (!Number.isFinite(s) || s === last) return;
          last = s;
          render(s);
        };

        const refresh = () => { setTrack(); measure(); last = NaN; tick(); };
        const ro = new ResizeObserver(refresh);
        ro.observe(stage);
        let dead = false;
        void document.fonts?.ready.then(() => { if (!dead) refresh(); });
        refresh();
        gsap.ticker.add(tick);

        return () => {
          dead = true;
          gsap.ticker.remove(tick);
          ro.disconnect();
          track.style.height = "";
          word0.style.transform = "";
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="ax-title" className="ax lp-dark">
      <AgentsStack />

      {/* Desktop: the stage scrolls in with the wire on it, then pins */}
      <div className="ax-live">
        <div className="ax-track" data-track>
          <div className="ax-stage" data-stage>
            {PHOTOS.map((src, i) => <div key={src} className="ax-bg" data-bg style={{ backgroundImage: `url(${src})`, zIndex: i }} />)}
            <div className="ax-scrim" aria-hidden />
            <svg className="ax-wire" aria-hidden preserveAspectRatio="none"><path data-wire d="M0 0V0" style={{ strokeDasharray: "0 9999" }} /></svg>

            <div className="ax-canvas">
              <div className="ax-count" aria-hidden data-chrome>
                <span className="cur">{STEPS.map((_, i) => <span key={i} data-cn>{pad(i + 1)}</span>)}</span>
                <span className="bar"><i data-fill /></span>
                <span className="all">{pad(N)}</span>
              </div>

              {STEPS.map((st, i) => (
                <div key={st.key} className="ax-t" aria-hidden data-title>
                  {i === 0
                    ? <span className="w0" data-word>{st.name.split("").map((ch, k) => <span key={k} data-l>{ch}</span>)}<span className="probe" data-probe /></span>
                    : st.name}
                </div>
              ))}

              <div className="ax-card" aria-hidden data-chrome>
                {STEPS.map((st, i) => <div key={st.key} className="ax-panel" data-panel><Moment k={i} /></div>)}
              </div>

              <p className="ax-cap" aria-hidden data-chrome>{AX.title.join(" ")}</p>
              <div className="ax-foot" data-chrome>
                <div className="lines" aria-hidden>{STEP_COPY.map((c) => <p key={c.title} className="line" data-line>{c.text}</p>)}</div>
                <div className="go" data-go><StartButton /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
