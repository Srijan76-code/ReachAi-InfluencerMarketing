"use client";

// "Use ReachAI from the AI you already use". Designed from the research in docs/plans/use-it-from-your-ai-design-research.md; the owner
// chose the "Focus" animation of four (Dec 8).
//
// The intro follows the journey straight after its last step (owner, Dec 8: no closing screen in between). Like every stair of the
// road above, the wire runs in from the LEFT: as the black stage rises it is drawn across from the left edge and plugs into the first
// letter of the centred title; the light then runs through the title from left to right, slowly, and the title holds before it goes.
//
// ONE layout for every step (the composition rules): the founder sits in the right third of a full-bleed photo; the words sit in the
// left third on one shared edge (1/12 of the width): a small label, a two-line headline (60), one sentence (19) and the step's product
// moment under it (Moments.tsx, each its own small animation), then empty dark space between the words and her. A soft gradient sits
// only behind the words.
//
// Focus: the photos crossfade (the old one dims first, so there is never a double image) and the words pull into focus from a soft
// blur. Order inside a step: the photo, then the label and headline, then the sentence, then the moment, which plays and holds still.
// ONE scroll clock s (screens since the stage pinned) feeds a pure render(s), drawn in the GSAP ticker right after Lenis; it runs backwards.
// Phones, tablets under 1180px and reduced motion get the plain stack (parts.tsx); on desktop that stack is what screen readers read.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { INTRO, LAB, N, PHOTOS, pad } from "./content";
import { osmo, out, sm } from "./ease";
import { Moment, animateMoment } from "./Moments";
import { AgentsStack, StartButton } from "./parts";
import "./agents.css";

const W = 1280;
// the intro, in screens of scroll since the stage pinned (s < 0 while it is still rising)
const WIRE = [-0.45, 0.2] as const;               // the wire is drawn across from the left edge, and touches the first letter at the end
const LIGHT = [0.2, 1.1] as const;                // then the light runs through the title, left to right
const GONE = [1.55, 2.15] as const;               // it holds, then goes softly out of focus
/** the middle of the move INTO each step; step 0's photo comes up as the intro goes */
const T = [2.1, 3.8, 5.5, 7.2];
const TW = 0.5;                                   // how long a photo crossfade takes, in screens
const S_END = T[N - 1] + 1.4;
const PLAY_AT = 0.25;                             // a moment starts this long after its step's photo is halfway in
const PLAY = 1.0;                                 // and plays over this many screens, then holds still for reading
const DIM = [70, 69, 65], INK = [241, 238, 230];
const mixc = (t: number) => `rgb(${DIM.map((d, i) => Math.round(d + (INK[i] - d) * t)).join(",")})`;
const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : "none");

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
        const spark = stage.querySelector<HTMLElement>("[data-spark]")!;
        const intro = stage.querySelector<HTMLElement>("[data-intro]")!;
        const introLines = Array.from(intro.querySelectorAll<HTMLElement>("[data-mline]"));
        const introSub = intro.querySelector<HTMLElement>("[data-isub]")!;
        const letters = Array.from(intro.querySelectorAll<HTMLElement>("[data-l]"));
        const scenes = Array.from(stage.querySelectorAll<HTMLElement>("[data-scene]")).map((sc) => ({
          el: sc,
          ph: sc.querySelector<HTMLElement>("[data-ph]")!,
          lines: Array.from(sc.querySelectorAll<HTMLElement>("[data-mline]")),
          sub: sc.querySelector<HTMLElement>("[data-sub]")!,
          card: sc.querySelector<HTMLElement>("[data-card]")!,
          moment: sc.querySelector<HTMLElement>("[data-m]")!,
          go: sc.querySelector<HTMLElement>("[data-go]"),
        }));

        let wireEnd = 0, wireY = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const measure = () => {
          track.style.height = `${vhNow() * (1 + S_END)}px`;
          const SC = Math.min(stage.clientWidth / W, stage.clientHeight / 720);
          stage.style.setProperty("--k", SC.toFixed(4));
          // the wire runs at the height of the first line's lower-case letters and stops a hair before the "U"
          const sr = stage.getBoundingClientRect(), u = letters[0].getBoundingClientRect();
          wireEnd = u.left - sr.left - 10 * SC;
          wireY = u.top - sr.top + u.height * 0.56;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${stage.clientWidth} ${stage.clientHeight}`);
          wire.setAttribute("d", `M0 ${wireY.toFixed(2)}H${wireEnd.toFixed(2)}`);
          wire.style.strokeWidth = `${Math.max(1.5, 2.5 * SC).toFixed(2)}px`;
          spark.style.top = `${wireY.toFixed(1)}px`;
        };

        /** opacity, a small rise and a blur in one write */
        const focus = (e: HTMLElement, o: number, y: number, b: number) => {
          e.style.opacity = o.toFixed(3);
          e.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
          e.style.filter = blur(b);
        };

        const render = (s: number) => {
          // ---------- intro: the wire comes in from the left, plugs into the "U", and the light runs through the title ----------
          const d = osmo(seg(s, WIRE[0], WIRE[1]));
          const gone = out(seg(s, GONE[0], GONE[1]));
          wire.style.strokeDasharray = `${(d * wireEnd).toFixed(2)} ${(wireEnd + 40).toFixed(2)}`;
          wire.style.opacity = (1 - gone).toFixed(3);
          // the moment of contact: a small flash where the wire meets the letter
          const hit = seg(s, WIRE[1] - 0.02, WIRE[1] + 0.25);
          spark.style.left = `${wireEnd.toFixed(1)}px`;
          spark.style.opacity = (hit > 0 && hit < 1 ? Math.sin(Math.PI * hit) * 0.9 : 0).toFixed(3);
          spark.style.transform = `translate(-50%, -50%) scale(${(0.6 + 1.2 * hit).toFixed(3)})`;
          const q = seg(s, LIGHT[0], LIGHT[1]);
          const n = letters.length;
          letters.forEach((l, k) => {
            const a = (k / n) * 0.75;
            l.style.color = mixc(sm(seg(q, a, a + 0.25)));
          });
          const subOn = sm(seg(q, 0.8, 1));
          introLines.forEach((ln, i) => { const t = seg(s, GONE[0] + i * 0.06, GONE[1] + i * 0.06); focus(ln, 1 - t, 0, t * 12); });
          focus(introSub, (0.25 + 0.75 * subOn) * (1 - gone), (1 - subOn) * 8, gone * 12);
          vis(intro, s < GONE[1] + 0.2);

          // ---------- the steps ----------
          scenes.forEach((sc, j) => {
            const Tj = T[j], Tn = j < N - 1 ? T[j + 1] : Infinity;
            const a = osmo(seg(s, Tj - TW / 2, Tj + TW / 2));              // this step's photo coming in
            const an = j < N - 1 ? osmo(seg(s, Tn - TW / 2, Tn + TW / 2)) : 0;   // the next one covering it
            const on = a > 0.001 && an < 0.999;
            vis(sc.el, on);
            if (!on) return;
            sc.ph.style.opacity = a.toFixed(3);
            sc.ph.style.transform = `scale(${(1.04 - 0.04 * a).toFixed(4)})`;
            sc.ph.style.filter = an > 0.001 ? `brightness(${(1 - 0.45 * an).toFixed(3)})` : "none";

            // the words pull into focus one after another, and all leave together before the next photo
            const inAt = (k: number) => out(seg(s, Tj + 0.02 + k * 0.06, Tj + 0.36 + k * 0.06));
            const leave = j < N - 1 ? out(seg(s, Tn - 0.38, Tn - 0.1)) : 0;
            sc.lines.forEach((ln, k) => { const t = inAt(k); focus(ln, t * (1 - leave), 0, (1 - t) * 10 + leave * 10); });
            const tSub = inAt(3);
            focus(sc.sub, tSub * (1 - leave), 0, (1 - tSub) * 10 + leave * 10);
            const tC = inAt(4);
            focus(sc.card, tC * (1 - leave), (1 - tC) * 10, (1 - tC) * 8 + leave * 8);
            animateMoment(j, sc.moment, clamp((s - Tj - PLAY_AT) / PLAY));
            if (sc.go) {
              const g = out(seg(s, Tj + PLAY_AT + PLAY * 0.9, Tj + PLAY_AT + PLAY + 0.1));
              focus(sc.go, g, (1 - g) * 10, (1 - g) * 6);
              sc.go.style.pointerEvents = g > 0.5 ? "auto" : "none";
            }
          });
        };

        let last = NaN;
        const tick = () => {
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, S_END + 1.3);
          if (!Number.isFinite(s) || s === last) return;
          last = s;
          render(s);
        };
        const refresh = () => { measure(); last = NaN; tick(); };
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
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="ax-title" className="ax lp-dark">
      <AgentsStack />

      <div className="ax-live">
        <div className="ax-track" data-track>
          <div className="ax-stage" data-stage>
            {/* the intro: black, the title in the middle, the wire runs in from the left into its first letter */}
            <div className="lab-intro" data-intro aria-hidden>
              <svg className="ax-wire" preserveAspectRatio="none"><path data-wire d="M0 0H0" style={{ strokeDasharray: "0 9999" }} /></svg>
              <span className="lab-spark" data-spark />
              <div className="lab-canvas">
                <div className="lab-ititle">
                  {INTRO.title.map((line) => (
                    <span key={line} className="ml" data-mline>
                      {line.split("").map((ch, k) => <span key={k} data-l>{ch}</span>)}
                    </span>
                  ))}
                </div>
                <p className="lab-isub" data-isub>{INTRO.sub}</p>
              </div>
            </div>

            {LAB.map((st, i) => (
              <div key={st.label} className="lab-scene" data-scene style={{ zIndex: i + 2 }}>
                <div className={`lab-ph p${i}`} data-ph style={{ backgroundImage: `url(${PHOTOS[i]})` }} />
                <div className="lab-canvas">
                  <div className="lab-words">
                    <p className="lab-label" aria-hidden><span className="ml" data-mline><b>{pad(i + 1)}</b>{st.label}</span></p>
                    <p className="lab-title" aria-hidden>
                      {st.title.map((t) => <span key={t} className="ml" data-mline>{t}</span>)}
                    </p>
                    <p className="lab-sub" data-sub aria-hidden>{st.sub}</p>
                    <div className="lab-card" data-card aria-hidden><Moment k={i} /></div>
                    {i === N - 1 && <div className="lab-go" data-go><StartButton /></div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
