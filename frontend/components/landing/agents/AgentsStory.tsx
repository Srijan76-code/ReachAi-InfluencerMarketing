"use client";

// "Use ReachAI from the AI you already use". Designed from the research in docs/plans/use-it-from-your-ai-design-research.md; the owner
// chose the "Focus" animation of four (Dec 8).
//
// The intro follows the journey straight after its last step (owner, Dec 8: no closing screen in between). Like every stair of the
// road above, the wire runs in from the LEFT: as the black stage rises it is drawn across from the left edge and plugs into the first
// letter of the centred title; the light then runs through the title from left to right, slowly, and the title holds before it goes.
//
// ONE layout for every step (the composition rules): the founder sits in the right third of a full-bleed photo; the words sit in the
// left third on one shared edge (1/12 of the width): a small label, a two-line headline, one sentence and the step's product moment
// under it (Moments.tsx, each its own small animation), then empty dark space between the words and her.
//
// The photos live (ambient.ts): light on her face answers the moment beside it, rain, steam, dust, a slow breath and push-in.
//
// It plays by itself (owner, Dec 8): once the stage is pinned, the page moves on slowly on its own, faster while a step changes and
// slower while a finished moment can be read; scrolling adds to it, so a fast scroller goes fast. Scrolling up, or the pause button,
// stops it for a while. ONE scroll clock s (screens since the stage pinned) feeds a pure render(s), drawn in the GSAP ticker right
// after Lenis; it runs backwards. Phones, tablets under 1180px and reduced motion get the plain stack (parts.tsx); on desktop that
// stack is what screen readers read.
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-ref";
import { clamp, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { DEFAULTS, GLOWS, TRANSITIONS, VARIANTS, createLife, type Life, type Picks } from "./ambient";
import { INTRO, LAB, N, PHOTOS, pad } from "./content";
import { osmo, out, sm } from "./ease";
import { Moment, animateMoment } from "./Moments";
import { AgentsStack, StartButton } from "./parts";
import "./agents.css";

const W = 1280;
const PHOTO_AR = 2000 / 1126;
/** where each photo is anchored when the screen crops it (x, y): the desk photo keeps its laptop clear of the card */
const ANCHOR = [[0, 0.4], [0.72, 0.4], [0.72, 0.4], [0.72, 0.4]] as const;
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
// autoplay, in screens per second: quick through a change of step, steady while a moment plays, slow while it can be read
const AUTO = { intro: 0.3, change: 0.32, play: 0.2, rest: 0.05, end: 0.12 } as const;
const PAUSE_ON_INPUT = 2.5;                       // seconds the autoplay waits after the reader scrolls up or uses the keys
const DIM = [70, 69, 65], INK = [241, 238, 230];
const mixc = (t: number) => `rgb(${DIM.map((d, i) => Math.round(d + (INK[i] - d) * t)).join(",")})`;
const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : "none");
const STORE = "ax-picks";
/** the version picker shows in development, or with ?versions in the address */
const showPicker = () => process.env.NODE_ENV === "development" || (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("versions"));

/** autoplay speed at s */
function speedAt(s: number) {
  if (s < T[0] - 0.3) return AUTO.intro;
  let j = 0;
  for (let i = 0; i < N; i++) if (s >= T[i] - 0.3) j = i;
  const rel = s - T[j];
  if (rel < PLAY_AT) return AUTO.change;
  if (rel < PLAY_AT + PLAY) return AUTO.play;
  return j === N - 1 ? AUTO.end : AUTO.rest;
}

export function AgentsStory() {
  const root = useRef<HTMLElement>(null);
  const [picks, setPicks] = useState<Picks>(DEFAULTS);
  const [playing, setPlaying] = useState(true);
  const [lab, setLab] = useState(false);
  const picksRef = useRef<Picks>(DEFAULTS);
  const playRef = useRef(true);
  const dirty = useRef(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setLab(showPicker());
      // ?autoplay=0 starts it paused (for checking frames by hand)
      if (new URLSearchParams(window.location.search).get("autoplay") === "0") setPlaying(false);
      try {
        const saved = JSON.parse(localStorage.getItem(STORE) || "null") as Picks | null;
        if (saved?.scenes?.length === N && saved.transition) setPicks(saved);
      } catch { /* a broken saved choice just means the defaults */ }
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => { picksRef.current = picks; dirty.current = true; }, [picks]);
  useEffect(() => { playRef.current = playing; }, [playing]);

  const choose = (next: Picks) => {
    setPicks(next);
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* private mode */ }
  };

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
        const ctrl = stage.querySelector<HTMLElement>("[data-ctrl]")!;
        const bars = Array.from(ctrl.querySelectorAll<HTMLElement>("[data-bar] i"));
        const scenes = Array.from(stage.querySelectorAll<HTMLElement>("[data-scene]")).map((sc, k) => {
          const plate = sc.querySelector<HTMLElement>("[data-plate]")!;
          return {
            el: sc,
            ph: sc.querySelector<HTMLElement>("[data-ph]")!,
            plate,
            life: createLife(k, plate, sc.querySelector<HTMLCanvasElement>("[data-fx]")!, Array.from(sc.querySelectorAll<HTMLElement>("[data-glow]"))) as Life,
            lines: Array.from(sc.querySelectorAll<HTMLElement>("[data-mline]")),
            sub: sc.querySelector<HTMLElement>("[data-sub]")!,
            card: sc.querySelector<HTMLElement>("[data-card]")!,
            moment: sc.querySelector<HTMLElement>("[data-m]")!,
            go: sc.querySelector<HTMLElement>("[data-go]"),
            on: false,
          };
        });

        let wireEnd = 0, wireY = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const measure = () => {
          track.style.height = `${vhNow() * (1 + S_END)}px`;
          const sw = stage.clientWidth, sh = stage.clientHeight;
          const SC = Math.min(sw / W, sh / 720);
          stage.style.setProperty("--k", SC.toFixed(4));
          // the wire runs at the height of the first line's lower-case letters and stops a hair before the "U"
          const sr = stage.getBoundingClientRect(), u = letters[0].getBoundingClientRect();
          wireEnd = u.left - sr.left - 10 * SC;
          wireY = u.top - sr.top + u.height * 0.56;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${sw} ${sh}`);
          wire.setAttribute("d", `M0 ${wireY.toFixed(2)}H${wireEnd.toFixed(2)}`);
          wire.style.strokeWidth = `${Math.max(1.5, 2.5 * SC).toFixed(2)}px`;
          spark.style.top = `${wireY.toFixed(1)}px`;
          // each photo sits in a box of its own shape that covers the stage, so the light, rain and steam stay on the right spot
          const pw = Math.max(sw, sh * PHOTO_AR), phh = pw / PHOTO_AR;
          scenes.forEach((sc, k) => {
            const [ax, ay] = ANCHOR[k];
            Object.assign(sc.plate.style, { width: `${pw}px`, height: `${phh}px`, left: `${((sw - pw) * ax).toFixed(1)}px`, top: `${((sh - phh) * ay).toFixed(1)}px` });
            sc.life.size(pw, phh);
          });
        };

        /** opacity, a small rise and a blur in one write */
        const focus = (e: HTMLElement, o: number, y: number, b: number) => {
          e.style.opacity = o.toFixed(3);
          e.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
          e.style.filter = blur(b);
        };
        const fOf = (j: number, s: number) => clamp((s - T[j] - PLAY_AT) / PLAY);
        const localOf = (j: number, s: number) => seg(s, T[j] - TW / 2, j < N - 1 ? T[j + 1] + TW / 2 : S_END);

        const render = (s: number) => {
          const tr = picksRef.current.transition;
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
            sc.on = a > 0.001 && an < 0.999;
            vis(sc.el, sc.on);
            if (!sc.on) return;
            // the change of photo, in the chosen version
            const dimOld = an > 0.001 ? `brightness(${(1 - 0.45 * an).toFixed(3)})` : "none";
            if (tr === "sweep") {
              // the new photo is uncovered by a soft edge of light moving left to right, like the wire
              const p = a * 130 - 15;
              sc.ph.style.opacity = a > 0 ? "1" : "0";
              sc.ph.style.maskImage = a < 0.999 ? `linear-gradient(90deg, #000 ${p.toFixed(1)}%, transparent ${(p + 15).toFixed(1)}%)` : "none";
              sc.ph.style.transform = `scale(${(1.02 - 0.02 * a).toFixed(4)})`;
            } else if (tr === "dolly") {
              // the camera moves: the old photo pushes on past us, the new one settles in from further back
              sc.ph.style.maskImage = "none";
              sc.ph.style.opacity = (a * (1 - 0.5 * an)).toFixed(3);
              sc.ph.style.transform = `scale(${(1.14 - 0.14 * a + 0.12 * an).toFixed(4)})`;
            } else {
              sc.ph.style.maskImage = "none";
              sc.ph.style.opacity = a.toFixed(3);
              sc.ph.style.transform = `scale(${(1.04 - 0.04 * a).toFixed(4)})`;
            }
            sc.ph.style.filter = dimOld;

            // the words pull into focus one after another, and all leave together before the next photo
            const inAt = (k: number) => out(seg(s, Tj + 0.02 + k * 0.06, Tj + 0.36 + k * 0.06));
            const leave = j < N - 1 ? out(seg(s, Tn - 0.38, Tn - 0.1)) : 0;
            sc.lines.forEach((ln, k) => { const t = inAt(k); focus(ln, t * (1 - leave), 0, (1 - t) * 10 + leave * 10); });
            const tSub = inAt(3);
            focus(sc.sub, tSub * (1 - leave), 0, (1 - tSub) * 10 + leave * 10);
            const tC = inAt(4);
            focus(sc.card, tC * (1 - leave), (1 - tC) * 10, (1 - tC) * 8 + leave * 8);
            animateMoment(j, sc.moment, fOf(j, s));
            if (sc.go) {
              const g = out(seg(s, Tj + PLAY_AT + PLAY * 0.9, Tj + PLAY_AT + PLAY + 0.1));
              focus(sc.go, g, (1 - g) * 10, (1 - g) * 6);
              sc.go.style.pointerEvents = g > 0.5 ? "auto" : "none";
            }
          });

          // ---------- the control: pause, and how far through each step ----------
          const c = sm(seg(s, -0.1, 0.3)) * (1 - sm(seg(s, S_END - 0.1, S_END + 0.4)));
          ctrl.style.opacity = c.toFixed(3);
          ctrl.style.pointerEvents = c > 0.5 ? "auto" : "none";
          bars.forEach((b, j) => {
            const from = T[j] - TW / 2, to = j < N - 1 ? T[j + 1] - TW / 2 : S_END;
            b.style.transform = `scaleX(${seg(s, from, to).toFixed(4)})`;
          });
        };

        // ---------- autoplay ----------
        let pauseUntil = 0, carry = 0;
        const now = () => performance.now() / 1000;
        const holdOff = () => { pauseUntil = now() + PAUSE_ON_INPUT; };
        const onWheel = (e: WheelEvent) => { if (e.deltaY < 0) holdOff(); };
        const onKey = (e: KeyboardEvent) => { if (["ArrowUp", "PageUp", "Home"].includes(e.key)) holdOff(); };
        const onTouch = () => holdOff();
        window.addEventListener("wheel", onWheel, { passive: true });
        window.addEventListener("keydown", onKey);
        window.addEventListener("touchstart", onTouch, { passive: true });
        const scrollOf = (s: number) => window.scrollY + track.getBoundingClientRect().top + s * vhNow();
        const jump = (j: number) => {
          const y = scrollOf(T[j] + PLAY_AT);
          holdOff();
          const l = getLenis();
          if (l) l.scrollTo(y, { duration: 1.2, force: true });
          else window.scrollTo({ top: y, behavior: "smooth" });
        };
        const barBtns = Array.from(ctrl.querySelectorAll<HTMLElement>("[data-bar]"));
        const onBar = barBtns.map((b, j) => { const fn = () => jump(j); b.addEventListener("click", fn); return fn; });

        const advance = (s: number, dt: number) => {
          if (!playRef.current || document.hidden || now() < pauseUntil) return;
          if (s < 0 || s >= S_END) return;
          const dy = speedAt(s) * vhNow() * Math.min(dt, 0.1);
          const l = getLenis();
          if (l) l.scrollTo(l.targetScroll + dy, { lerp: 0.12, force: true });
          else {
            carry += dy;
            const step = Math.trunc(carry);
            if (step) { window.scrollBy(0, step); carry -= step; }
          }
        };

        let last = NaN, prevT = now();
        const tick = () => {
          const t = now(), dt = t - prevT;
          prevT = t;
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, S_END + 1.3);
          if (!Number.isFinite(s)) return;
          if (s !== last || dirty.current) { last = s; dirty.current = false; render(s); }
          // the photos keep living between scrolls
          scenes.forEach((sc, j) => { if (sc.on) sc.life.draw(t, dt, fOf(j, s), localOf(j, s), picksRef.current.scenes[j]); });
          advance(s, dt);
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
          window.removeEventListener("wheel", onWheel);
          window.removeEventListener("keydown", onKey);
          window.removeEventListener("touchstart", onTouch);
          barBtns.forEach((b, j) => b.removeEventListener("click", onBar[j]));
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
                <div className="lab-ph" data-ph>
                  <div className="lab-plate" data-plate>
                    <div className="lab-img" style={{ backgroundImage: `url(${PHOTOS[i]})` }} />
                    {GLOWS[i].map((g, k) => (
                      <i key={k} className="lab-glow" data-glow style={{ left: `${g.at[0] * 100}%`, top: `${g.at[1] * 100}%`, width: `${g.r * 200}%` }} />
                    ))}
                    <canvas className="lab-fx" data-fx />
                  </div>
                </div>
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

            {/* it plays by itself: pause it, or jump to a step */}
            <div className="lab-canvas lab-ui">
              <div className="lab-ctrl" data-ctrl>
                <button type="button" className="pp" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the story" : "Play the story"}>
                  {playing ? <Pause size={12} fill="currentColor" strokeWidth={0} aria-hidden /> : <Play size={12} fill="currentColor" strokeWidth={0} aria-hidden />}
                </button>
                {LAB.map((st, i) => (
                  <button key={st.label} type="button" className="bar" data-bar aria-label={`Go to step ${i + 1}, ${st.label}`}><i /></button>
                ))}
              </div>
            </div>

            {lab && <Picker picks={picks} onChange={choose} />}
          </div>
        </div>
      </div>
    </section>
  );
}

/** compare versions of each step's photo life and of the change between photos (development only, or ?versions) */
function Picker({ picks, onChange }: { picks: Picks; onChange: (p: Picks) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="lab-picker">
      <button type="button" className="hd" onClick={() => setOpen((o) => !o)}>Versions {open ? "−" : "+"}</button>
      {open && (
        <>
          {VARIANTS.map((vs, j) => (
            <div key={j} className="row">
              <span className="nm">{LAB[j].label}</span>
              {vs.map((v) => (
                <button key={v.id} type="button" aria-pressed={picks.scenes[j] === v.id}
                  onClick={() => onChange({ ...picks, scenes: picks.scenes.map((x, i) => (i === j ? v.id : x)) })}>{v.name}</button>
              ))}
            </div>
          ))}
          <div className="row">
            <span className="nm">Change</span>
            {TRANSITIONS.map((v) => (
              <button key={v.id} type="button" aria-pressed={picks.transition === v.id} onClick={() => onChange({ ...picks, transition: v.id })}>{v.name}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
