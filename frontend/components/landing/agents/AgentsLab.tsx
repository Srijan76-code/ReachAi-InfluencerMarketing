"use client";

// "Use ReachAI from the AI you already use", Dec 8 redesign from the research in docs/plans/use-it-from-your-ai-design-research.md.
//
// ONE layout for every step (the composition rules): the founder sits in the right third of a full-bleed photo; the words sit in the
// left third on one shared edge (1/12 of the width): a small label, a two-line headline (60), one sentence (19) and one small product
// card under it, then empty dark space between the words and her. A soft gradient sits only behind the words, never over the photo.
// Before the steps, a black intro: the wire from the road above plugs into the middle of the centred title, the light spreads out.
//
// FOUR ways to move between steps, for the owner to choose (a small switcher sits at the bottom of the screen while the section shows,
// and ?ax=1..4 opens one directly). Every mode is drawn by ONE scroll clock s (screens since the stage pinned) through a pure render(s):
//   1 Pages    the next photo rises over the last one like a page (clip-path), the headline's lines rise out of a mask
//   2 Focus    the photos crossfade (the old one dims first), the words pull into focus from a soft blur
//   3 Stack    each step is a whole card that slides up over the last, which sinks back and darkens
//   4 Push-in  each photo slowly zooms out while it shows; the words roll in place, the card keeps its spot and changes inside
// Motion rules from the research: one easing (cubic-bezier .625 .05 0 1, Osmo's), only transform, opacity, clip-path and a small blur,
// the photo moves first, then the words, then the card; everything holds still for reading; it all runs backwards.
// Phones, tablets under 1180px and reduced motion get the plain stack (parts.tsx); on desktop that stack is what screen readers read.
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { INTRO, LAB, N, PHOTOS, pad } from "./content";
import { Moment } from "./Moments";
import { AgentsStack, StartButton, collectBlocks, osmo, playBlocks, sm } from "./parts";
import "./agents.css";

export const MODES = [
  { id: 1, name: "Pages" },
  { id: 2, name: "Focus" },
  { id: 3, name: "Stack" },
  { id: 4, name: "Push-in" },
] as const;

const W = 1280;
const FS = 60;                                    // the headline size on the design canvas (.lab-title)
/** the middle of the move INTO each step, in screens of scroll since the stage pinned; step 0's move is the way out of the intro */
const T = [0.45, 2.05, 3.65, 5.25];
const TW = 0.46;                                  // how long a photo move takes, in screens
const S_END = T[N - 1] + 1.35;
const CARD = 0.85;                                // how long a card takes to play, in screens
// the wire lands on the top of the lower-case letter nearest the middle of the intro's first line
const X_H = 0.5;
const PLUG_AT = 0.5;
const DIM = [92, 90, 85], INK = [241, 238, 230];
const mixc = (t: number) => `rgb(${DIM.map((d, i) => Math.round(d + (INK[i] - d) * t)).join(",")})`;
/** the site's entrance curve for the words (expo-like ease-out), the photos use Osmo's */
const out = (t: number) => 1 - Math.pow(1 - clamp(t), 4);

export function AgentsLab({ initial = 1 }: { initial?: number }) {
  const root = useRef<HTMLElement>(null);
  const [mode, setMode] = useState(initial);
  const modeRef = useRef(initial);
  const redraw = useRef<() => void>(() => {});
  const [near, setNear] = useState(false);

  useEffect(() => { modeRef.current = mode; redraw.current(); }, [mode]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const wire = stage.querySelector<SVGPathElement>("[data-wire]")!;
        const intro = stage.querySelector<HTMLElement>("[data-intro]")!;
        const introLines = Array.from(intro.querySelectorAll<HTMLElement>("[data-mline]"));
        const introSub = intro.querySelector<HTMLElement>("[data-isub]")!;
        const line0 = intro.querySelector<HTMLElement>("[data-line0]")!;
        const letters = Array.from(line0.querySelectorAll<HTMLElement>("[data-l]"));
        const probe = line0.querySelector<HTMLElement>("[data-probe]")!;
        const scenes = Array.from(stage.querySelectorAll<HTMLElement>("[data-scene]")).map((sc) => ({
          el: sc,
          ph: sc.querySelector<HTMLElement>("[data-ph]")!,
          dim: sc.querySelector<HTMLElement>("[data-dim]")!,
          lines: Array.from(sc.querySelectorAll<HTMLElement>("[data-mline]")),
          sub: sc.querySelector<HTMLElement>("[data-sub]")!,
          card: sc.querySelector<HTMLElement>("[data-card]")!,
          cbg: sc.querySelector<HTMLElement>("[data-cbg]")!,
          cin: sc.querySelector<HTMLElement>("[data-cin]")!,
          go: sc.querySelector<HTMLElement>("[data-go]"),
          blocks: collectBlocks(sc.querySelector<HTMLElement>("[data-cin]")!),
          h: 0,
        }));

        let nearV = false;
        let SC = 1, vh = 0, kc = 0, wireTop = 0, slope = 1, sC = -0.3;
        const vhNow = () => Math.max(1, window.innerHeight);
        const measure = () => {
          vh = vhNow();
          track.style.height = `${vh * (1 + S_END)}px`;
          SC = Math.min(stage.clientWidth / W, stage.clientHeight / 720);
          stage.style.setProperty("--k", SC.toFixed(4));
          scenes.forEach((sc) => { sc.h = sc.cin.offsetHeight; });
          // the letter nearest the middle of the first line takes the wire; the line moves a few px so it stands on the centre line
          line0.style.transform = "";
          const mid = line0.offsetWidth / 2;
          const cx = (l: HTMLElement) => l.offsetLeft - line0.offsetLeft + l.offsetWidth / 2;
          const lower = letters.map((l, k) => (/[a-z]/.test(l.textContent ?? "") ? k : -1)).filter((k) => k >= 0);
          kc = lower.reduce((b, k) => (Math.abs(cx(letters[k]) - mid) < Math.abs(cx(letters[b]) - mid) ? k : b), lower[0]);
          line0.style.transform = `translateX(${(mid - cx(letters[kc])).toFixed(1)}px)`;
          const sr = stage.getBoundingClientRect(), pr = probe.getBoundingClientRect();
          wireTop = pr.bottom - sr.top - X_H * FS * SC;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${stage.clientWidth} ${stage.clientHeight}`);
          wire.setAttribute("d", `M${stage.clientWidth / 2} 0V${wireTop.toFixed(2)}`);
          wire.style.strokeWidth = `${Math.max(1.5, 2.5 * SC).toFixed(2)}px`;
          const rC = (1 - PLUG_AT) * vh + wireTop;
          slope = wireTop / rC;
          sC = rC / vh - 1;
        };

        // ---------- small writers: every mode writes every property, so switching modes never leaves a stale style ----------
        const set = (e: HTMLElement, o: number, tf: string, filter = "none", clip = "none") => {
          e.style.opacity = o.toFixed(3);
          e.style.transform = tf;
          e.style.filter = filter;
          e.style.clipPath = clip;
        };
        const ty = (px: number) => `translate3d(0,${px.toFixed(2)}px,0)`;
        const typ = (pc: number) => `translate3d(0,${pc.toFixed(2)}%,0)`;
        const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : "none");

        const render = (s: number) => {
          const m = modeRef.current;
          const nr = s > -0.4 && s < S_END + 0.2;
          if (nr !== nearV) { nearV = nr; setNear(nr); }

          // ---------- intro: the wire is drawn in while the stage scrolls up, and lights the title from the middle ----------
          const r = vh * (1 + Math.min(s, 0));
          const a0 = osmo(seg(s, T[0] - TW / 2, T[0] + TW / 2));          // how far step 1 has come in
          const drawn = clamp(r * slope, 0, wireTop) * (1 - sm(seg(s, T[0] - 0.4, T[0] - 0.1)));
          wire.style.strokeDasharray = `${drawn.toFixed(2)} ${(wireTop + 20).toFixed(2)}`;
          const tl = sm(seg(s, sC, sC + 0.08)), q = seg(s, sC + 0.03, sC + 0.45);
          const far = Math.max(kc, letters.length - 1 - kc);
          letters.forEach((l, k) => {
            const d0 = (Math.abs(k - kc) / far) * 0.6;
            l.style.color = mixc(k === kc ? tl : sm(seg(q, d0, d0 + 0.4)));
          });
          const rest = sm(seg(q, 0.7, 1));                                 // the second line and the sentence light last
          introLines[1].style.color = mixc(rest);
          // the intro leaves: as a mask rise (1), a blur (2), sinking under the first card (3), or a roll (4)
          const iOut = out(seg(s, T[0] - 0.42, T[0] - 0.12));
          if (m === 3) {
            introLines.forEach((ln) => set(ln, 1, typ(0)));
            set(intro, 1 - 0.6 * a0, `scale(${(1 - 0.08 * a0).toFixed(4)})`);
            set(introSub, 0.4 + 0.6 * rest, ty(0));
          } else if (m === 4) {
            const roll = osmo(seg(s, T[0] - 0.14, T[0] + 0.14));
            introLines.forEach((ln) => set(ln, 1, typ(-roll * 108)));
            set(intro, 1, "none");
            set(introSub, (0.4 + 0.6 * rest) * (1 - roll), ty(-roll * 12));
          } else if (m === 2) {
            introLines.forEach((ln, i) => { const t = seg(s, T[0] - 0.42 + i * 0.04, T[0] - 0.12 + i * 0.04); set(ln, 1 - t, typ(0), blur(t * 12)); });
            set(intro, 1, "none");
            set(introSub, (0.4 + 0.6 * rest) * (1 - iOut), ty(0), blur(iOut * 12));
          } else {
            introLines.forEach((ln, i) => set(ln, 1, typ(-out(seg(s, T[0] - 0.42 + i * 0.05, T[0] - 0.14 + i * 0.05)) * 108)));
            set(intro, 1, "none");
            set(introSub, (0.4 + 0.6 * rest) * (1 - iOut), ty(-iOut * 12));
          }
          introSub.style.color = "";
          vis(intro, !(m === 3 ? a0 >= 0.999 : s > T[0] + 0.3));

          // ---------- the steps ----------
          scenes.forEach((sc, j) => {
            const Tj = T[j], Tn = j < N - 1 ? T[j + 1] : Infinity;
            const a = osmo(seg(s, Tj - TW / 2, Tj + TW / 2));              // this step's photo coming in
            const an = j < N - 1 ? osmo(seg(s, Tn - TW / 2, Tn + TW / 2)) : 0;   // the next one covering it
            const on = a > 0.001 && an < 0.999;
            vis(sc.el, on);
            if (!on) return;

            // the photo layer
            if (m === 1) {
              set(sc.el, 1, "none");
              set(sc.ph, 1, typ(-8 * an), "none", `inset(${((1 - a) * 100).toFixed(2)}% 0 0 0)`);
              set(sc.dim, 0, "none");
            } else if (m === 2) {
              set(sc.el, 1, "none");
              set(sc.ph, a, `scale(${(1.04 - 0.04 * a).toFixed(4)})`, `brightness(${(1 - 0.45 * an).toFixed(3)})`);
              set(sc.dim, 0, "none");
            } else if (m === 3) {
              set(sc.el, 1, `translate3d(0,${((1 - a) * 100).toFixed(3)}%,0) scale(${(1 - 0.08 * an).toFixed(4)})`);
              set(sc.ph, 1, "none");
              set(sc.dim, 0.65 * an, "none");
            } else {
              const fade = osmo(seg(s, Tj - 0.14, Tj + 0.14));
              const end = j < N - 1 ? Tn + 0.14 : S_END;
              set(sc.el, 1, "none");
              set(sc.ph, fade, `scale(${(1.2 - 0.2 * sm(seg(s, Tj - 0.14, end))).toFixed(4)})`);
              set(sc.dim, 0, "none");
            }

            // the words: label + two headline lines (masked), the sentence, the card, then Start free on the last step
            const inAt = (k: number) => out(seg(s, Tj + 0.02 + k * 0.05, Tj + 0.32 + k * 0.05));
            const leave = j < N - 1 && m !== 3 && m !== 4 ? out(seg(s, Tn - 0.34, Tn - 0.1)) : 0;
            const rollIn = osmo(seg(s, Tj - 0.14, Tj + 0.14));
            const rollOut = j < N - 1 ? osmo(seg(s, Tn - 0.14, Tn + 0.14)) : 0;
            sc.lines.forEach((ln, k) => {
              if (m === 2) { const t = inAt(k); set(ln, t * (1 - leave), typ(0), blur((1 - t) * 10 + leave * 10)); }
              else if (m === 4) set(ln, 1, typ((1 - rollIn) * 108 - rollOut * 108));
              else set(ln, 1, typ((1 - inAt(k)) * 108 - leave * 108));
            });
            const tSub = m === 4 ? rollIn * (1 - rollOut) : inAt(3) * (1 - leave);
            if (m === 2) set(sc.sub, tSub, ty(0), blur((1 - inAt(3)) * 10 + leave * 10));
            else set(sc.sub, tSub, ty(m === 4 ? (1 - rollIn) * 10 - rollOut * 10 : (1 - inAt(3)) * 14 - leave * 10));

            // the card: it lands after the words, then plays its moment, then holds still for reading
            const cIn = m === 4 ? rollIn : inAt(4);
            const cOut = m === 4 ? rollOut : leave;
            if (m === 4) {
              // the card keeps its place: its glass grows or shrinks from the last card's height while the inside crossfades
              const prev = j > 0 ? scenes[j - 1].h : sc.h;
              const hh = prev + (sc.h - prev) * rollIn;
              set(sc.card, 1, "none");
              sc.cbg.style.height = `${hh.toFixed(1)}px`;
              // exactly one glass shows at a time: this one takes over the moment the next roll starts
              const glass = (j === 0 ? rollIn : rollIn > 0 ? 1 : 0) * (rollOut > 0 ? 0 : 1);
              sc.cbg.style.opacity = glass.toFixed(3);
              set(sc.cin, sm(seg(rollIn, 0.2, 0.7)) * (1 - sm(seg(rollOut, 0, 0.4))), "none");
            } else {
              sc.cbg.style.height = "";
              sc.cbg.style.opacity = "1";
              set(sc.cin, 1, "none");
              if (m === 2) set(sc.card, cIn * (1 - cOut), ty(0), blur((1 - cIn) * 8 + cOut * 8));
              else set(sc.card, cIn * (1 - cOut), ty((1 - cIn) * 18 - cOut * 10));
            }
            playBlocks(sc.blocks, clamp((s - (Tj + (m === 4 ? -0.12 : 0.25))) / CARD));
            if (sc.go) {
              const g = out(seg(s, Tj + 0.5, Tj + 0.75));
              set(sc.go, g, ty((1 - g) * 12));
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
        redraw.current = () => { last = NaN; tick(); };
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
          line0.style.transform = "";
          redraw.current = () => {};
          setNear(false);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const pick = (id: number) => {
    setMode(id);
    const u = new URL(window.location.href);
    u.searchParams.set("ax", String(id));
    window.history.replaceState(null, "", u);
  };

  return (
    <section ref={root} aria-labelledby="ax-title" className="ax lp-dark" data-mode={mode}>
      <AgentsStack />

      <div className="ax-live">
        <div className="ax-track" data-track>
          <div className="ax-stage" data-stage>
            {/* the intro: black, the title in the middle, the wire plugs into it */}
            <div className="lab-intro" data-intro aria-hidden>
              <svg className="ax-wire" preserveAspectRatio="none"><path data-wire d="M0 0V0" style={{ strokeDasharray: "0 9999" }} /></svg>
              <div className="lab-canvas">
                <div className="lab-ititle">
                  <span className="mask"><span className="ml" data-mline>
                    <span className="l0" data-line0>
                      {INTRO.title[0].split("").map((ch, k) => <span key={k} data-l>{ch}</span>)}
                      <span className="probe" data-probe />
                    </span>
                  </span></span>
                  <span className="mask"><span className="ml" data-mline>{INTRO.title[1]}</span></span>
                </div>
                <p className="lab-isub" data-isub>{INTRO.sub}</p>
              </div>
            </div>

            {LAB.map((st, i) => (
              <div key={st.label} className="lab-scene" data-scene style={{ zIndex: i + 2 }}>
                <div className={`lab-ph p${i}`} data-ph style={{ backgroundImage: `url(${PHOTOS[i]})` }} />
                <div className="lab-dim" data-dim />
                <div className="lab-canvas">
                  <div className="lab-words">
                    <p className="lab-label" aria-hidden><span className="mask"><span className="ml" data-mline><b>{pad(i + 1)}</b>{st.label}</span></span></p>
                    <p className="lab-title" aria-hidden>
                      {st.title.map((t) => <span key={t} className="mask"><span className="ml" data-mline>{t}</span></span>)}
                    </p>
                    <p className="lab-sub" data-sub aria-hidden>{st.sub}</p>
                    <div className="lab-card" data-card aria-hidden><div className="cbg" data-cbg /><div className="cin" data-cin><Moment k={i} /></div></div>
                    {i === N - 1 && <div className="lab-go" data-go><StartButton /></div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* while the owner chooses: switch the animation without reloading (desktop only, while the section is on screen) */}
      <div className={`lab-switch${near ? " on" : ""}`} role="group" aria-label="Animation style">
        {MODES.map((md) => (
          <button key={md.id} type="button" aria-pressed={mode === md.id} onClick={() => pick(md.id)}>
            <span>{md.id}</span>{md.name}
          </button>
        ))}
      </div>
    </section>
  );
}
