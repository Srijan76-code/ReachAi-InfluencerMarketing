"use client";

// "Use ReachAI from the AI you already use". Dec 9 redesign from three research reports (docs/plans/use-it-from-your-ai-design-research.md,
// "Dec 9"): the owner judged the photo-led version not award level. What the research agreed on, and what this builds:
//   - ONE object that keeps its place and changes state: the window of "your AI" (Window.tsx), large, the conversation as the content
//     (Granola, Zapier MCP, Apple's pinned product). It replaces four separate photos with four small cards.
//   - Scroll picks the step; TIME plays the step's beats once it is on (Zapier, Sentry, Apple's timed galleries, NRK). So the story plays
//     by itself, a fast scroller goes fast, and the page is never pushed. Going back up shows a step finished.
//   - Uneven beats (Ask, the longest), shorter pins (about 6.4 screens with the intro, was 9.6), and wayfinding: a rail with the four
//     steps that fills as each plays, and jumps when clicked.
//   - Auto-advance (owner, Dec 8): when a step has played and held, the page glides to the next one, unless you are scrolling. It has a
//     pause button (WCAG 2.2.2). The research advises against moving the page, so it is a switch to compare (on by default, as asked).
// Two layouts to compare (temporary switcher, development or ?versions; ?ax=a or ?ax=b):
//   A "Her night": the photos stay behind, one per step (breath, rain and steam, the light sweep between them); the window sits in the
//     dark left half, the founder in the right third.
//   B "Centre stage": no photos; the window centred on black under a soft top glow, the words centred above it (Apple's pin-centre).
// The intro (the wire from the road lighting the title) is unchanged and still scrubbed by scroll.
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-ref";
import { clamp, eq, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { createLife, type Life } from "./ambient";
import { INTRO, LAB, N, PHOTOS, pad } from "./content";
import { osmo, out, sm } from "./ease";
import { AgentsStack, StartButton } from "./parts";
import { AiWindow, drawWindow, type WinState } from "./Window";
import "./agents.css";

const W = 1280;
const PHOTO_AR = 2000 / 1126;
/** where each photo is anchored when the screen crops it (x, y) */
const ANCHOR = [[0, 0.4], [0.72, 0.4], [0.72, 0.4], [0.72, 0.4]] as const;
// ---- the scroll clock, in screens since the stage pinned (s < 0 while it is still rising) ----
const WIRE = [-0.45, 0.2] as const;               // the wire is drawn across from the left edge into the first letter
const LIGHT = [0.2, 1.0] as const;                // the light runs through the title, left to right
const GONE = [1.25, 1.7] as const;                // it holds, then goes out of focus
const ENTER = [1.45, 2.0] as const;               // the window, the first words (and in A the first photo) come up
/** where each step starts, and how much scroll it owns (uneven: Ask is the longest) */
const B = [2.0, 3.1, 3.9, 5.1];
const LEN = [1.1, 0.8, 1.2, 1.3];
const S_END = B[N - 1] + LEN[N - 1];
// ---- the time clock: how long each step's beats take once it is on, and how long the finished step holds before auto-advance ----
const DUR = [5.4, 6.4, 7.6, 8.0];
const HOLD = 2.2;
const IDLE = 2.5;                                 // auto-advance waits this long after the reader last scrolled
const DIM = [70, 69, 65], INK = [241, 238, 230];
const mixc = (t: number) => `rgb(${DIM.map((d, i) => Math.round(d + (INK[i] - d) * t)).join(",")})`;
const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : "none");
const STORE = "ax-lab";
type Lab = { layout: "a" | "b"; auto: boolean };
const LAB_DEFAULT: Lab = { layout: "a", auto: true };

export function AgentsStory() {
  const root = useRef<HTMLElement>(null);
  const [lab, setLab] = useState<Lab>(LAB_DEFAULT);
  const [showLab, setShowLab] = useState(false);
  const [playing, setPlaying] = useState(true);
  const labRef = useRef<Lab>(LAB_DEFAULT);
  const playRef = useRef(true);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const q = new URLSearchParams(window.location.search);
      setShowLab(process.env.NODE_ENV === "development" || q.has("versions"));
      let next = LAB_DEFAULT;
      try { next = { ...next, ...(JSON.parse(localStorage.getItem(STORE) || "{}") as Partial<Lab>) }; } catch { /* defaults */ }
      if (q.get("ax") === "a" || q.get("ax") === "b") next = { ...next, layout: q.get("ax") as Lab["layout"] };
      if (q.get("autoplay") === "0") next = { ...next, auto: false };
      setLab(next);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => { labRef.current = lab; }, [lab]);
  useEffect(() => { playRef.current = playing; }, [playing]);
  const choose = (next: Lab) => {
    setLab(next);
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
        const win = stage.querySelector<HTMLElement>("[data-win]")!;
        const aw = win.querySelector<HTMLElement>("[data-aw]")!;
        const heads = Array.from(stage.querySelectorAll<HTMLElement>("[data-hd]"));
        const rail = stage.querySelector<HTMLElement>("[data-rail]")!;
        const segs = Array.from(rail.querySelectorAll<HTMLElement>("[data-seg]"));
        const fills = segs.map((b) => b.querySelector<HTMLElement>("i b")!);
        const cta = stage.querySelector<HTMLElement>("[data-cta]")!;
        const photos = Array.from(stage.querySelectorAll<HTMLElement>("[data-photo]")).map((ph, k) => {
          const plate = ph.querySelector<HTMLElement>("[data-plate]")!;
          return { ph, plate, life: createLife(k, plate, ph.querySelector<HTMLCanvasElement>("[data-fx]")) as Life, on: false };
        });

        let wireEnd = 0, wireY = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const measure = () => {
          track.style.height = `${vhNow() * (1 + S_END)}px`;
          const sw = stage.clientWidth, sh = stage.clientHeight;
          const SC = Math.min(sw / W, sh / 720);
          stage.style.setProperty("--k", SC.toFixed(4));
          const sr = stage.getBoundingClientRect(), u = letters[0].getBoundingClientRect();
          wireEnd = u.left - sr.left - 10 * SC;
          wireY = u.top - sr.top + u.height * 0.56;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${sw} ${sh}`);
          wire.setAttribute("d", `M0 ${wireY.toFixed(2)}H${wireEnd.toFixed(2)}`);
          wire.style.strokeWidth = `${Math.max(1.5, 2.5 * SC).toFixed(2)}px`;
          spark.style.top = `${wireY.toFixed(1)}px`;
          const pw = Math.max(sw, sh * PHOTO_AR), phh = pw / PHOTO_AR;
          photos.forEach((p, k) => {
            const [ax, ay] = ANCHOR[k];
            Object.assign(p.plate.style, { width: `${pw}px`, height: `${phh}px`, left: `${((sw - pw) * ax).toFixed(1)}px`, top: `${((sh - phh) * ay).toFixed(1)}px` });
            p.life.size(pw, phh);
          });
        };

        const focus = (e: HTMLElement, o: number, y: number, b: number) => {
          e.style.opacity = o.toFixed(3);
          e.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
          e.style.filter = blur(b);
        };

        // ---------- the intro (scrubbed by scroll, as before) ----------
        const renderIntro = (s: number) => {
          const d = osmo(seg(s, WIRE[0], WIRE[1]));
          const gone = out(seg(s, GONE[0], GONE[1]));
          wire.style.strokeDasharray = `${(d * wireEnd).toFixed(2)} ${(wireEnd + 40).toFixed(2)}`;
          wire.style.opacity = (1 - gone).toFixed(3);
          const hit = seg(s, WIRE[1] - 0.02, WIRE[1] + 0.25);
          spark.style.left = `${wireEnd.toFixed(1)}px`;
          spark.style.opacity = (hit > 0 && hit < 1 ? Math.sin(Math.PI * hit) * 0.9 : 0).toFixed(3);
          spark.style.transform = `translate(-50%, -50%) scale(${(0.6 + 1.2 * hit).toFixed(3)})`;
          const q = seg(s, LIGHT[0], LIGHT[1]);
          const n = letters.length;
          letters.forEach((l, k) => { const a = (k / n) * 0.75; l.style.color = mixc(sm(seg(q, a, a + 0.25))); });
          const subOn = sm(seg(q, 0.8, 1));
          introLines.forEach((ln, i) => { const t = seg(s, GONE[0] + i * 0.06, GONE[1] + i * 0.06); focus(ln, 1 - t, 0, t * 12); });
          focus(introSub, (0.25 + 0.75 * subOn) * (1 - gone), (1 - subOn) * 8, gone * 12);
          vis(intro, s < GONE[1] + 0.2);
        };

        // ---------- the steps: scroll picks the step, time plays it ----------
        const st: WinState = { J: -1, prev: -1, sw: 1, m: [0, 0, 0, 0] };
        let tSwitch = -10;
        const doneAt = [0, 0, 0, 0];
        // development only: a capture script can set the clock (window.__axT, seconds) to render a smooth video frame by frame
        const now = () => {
          const o = process.env.NODE_ENV === "development" ? (window as unknown as { __axT?: number }).__axT : undefined;
          return typeof o === "number" ? o : performance.now() / 1000;
        };
        const stepOf = (s: number) => { let j = -1; for (let i = 0; i < N; i++) if (s >= B[i]) j = i; return j; };
        const advanceClock = (s: number, dt: number) => {
          const J = stepOf(s);
          if (J !== st.J) {
            const forward = J > st.J;
            for (let i = 0; i < N; i++) st.m[i] = i < J ? 1 : i > J ? 0 : forward ? 0 : 1;
            st.prev = st.J;
            st.J = J;
            tSwitch = now();
            if (J >= 0 && st.m[J] >= 1) doneAt[J] = now();
          }
          st.sw = clamp((now() - tSwitch) / 0.45);
          if (st.J >= 0) {
            const was = st.m[st.J];
            const byScroll = seg(s, B[st.J], B[st.J] + LEN[st.J] * 0.85);
            st.m[st.J] = Math.min(1, Math.max(was + dt / DUR[st.J], byScroll));
            if (was < 1 && st.m[st.J] >= 1) doneAt[st.J] = now();
          }
        };

        const renderSteps = (s: number) => {
          const t = now();
          const enter = eq(seg(s, ENTER[0], ENTER[1]));
          const J = st.J, hJ = Math.max(J, 0), since = t - tSwitch;
          // the window
          focus(win, enter, (1 - enter) * 24, (1 - enter) * 8);
          win.style.visibility = enter > 0.001 ? "visible" : "hidden";
          drawWindow(aw, st);
          // the words: the old ones leave quickly, the new ones come into focus
          heads.forEach((h, i) => {
            if (J < 0) { const o = i === 0 ? enter : 0; focus(h, o, (1 - o) * 10, (1 - o) * 8); return; }
            if (i === hJ) { const o = st.prev < 0 ? 1 : eq(clamp((since - 0.12) / 0.4)); focus(h, o, (1 - o) * 10, (1 - o) * 8); }
            else if (i === st.prev && since < 0.3) { const o = 1 - clamp(since / 0.22); focus(h, o, (o - 1) * 8, (1 - o) * 6); }
            else focus(h, 0, 0, 0);
          });
          // the rail: one bar per step that fills as the step plays; the button to start appears when the story has ended
          const end = J === N - 1 ? eq(clamp((t - doneAt[N - 1] - 0.4) / 0.6)) * (st.m[N - 1] >= 1 ? 1 : 0) : 0;
          const railOn = enter * (1 - end);
          focus(rail, railOn, (1 - railOn) * 8, 0);
          rail.style.pointerEvents = railOn > 0.5 ? "auto" : "none";
          segs.forEach((b, j) => b.classList.toggle("on", j === J));
          fills.forEach((b, j) => { b.style.transform = `scaleX(${(j < J ? 1 : j > J ? 0 : st.m[j]).toFixed(4)})`; });
          focus(cta, end, (1 - end) * 10, (1 - end) * 6);
          cta.style.pointerEvents = end > 0.5 ? "auto" : "none";
          // the photos (layout A): the new one is uncovered left to right, the old one goes dark as the edge passes
          if (labRef.current.layout === "a") {
            const pJ = hJ, pP = st.prev < 0 ? -1 : st.prev, sweep = eq(clamp(since / 1.0));
            photos.forEach((p, i) => {
              const isOn = i === pJ, isOld = i === pP && i !== pJ && sweep < 1;
              p.on = (isOn && (J >= 0 || enter > 0.001)) || isOld;
              vis(p.ph, p.on);
              if (!p.on) return;
              p.ph.style.zIndex = isOn ? "3" : "2";
              if (isOn) {
                p.ph.style.opacity = (J < 0 ? enter : 1).toFixed(3);
                const edge = sweep * 120 - 10;
                p.ph.style.maskImage = J >= 0 && pP >= 0 && sweep < 1 ? `linear-gradient(90deg, #000 ${edge.toFixed(1)}%, transparent ${(edge + 10).toFixed(1)}%)` : "none";
                p.ph.style.filter = "none";
              } else {
                p.ph.style.maskImage = "none";
                p.ph.style.filter = `brightness(${(1 - 0.9 * sweep).toFixed(3)})`;
              }
            });
          } else photos.forEach((p) => { p.on = false; vis(p.ph, false); });
        };

        // ---------- auto-advance: when a step has played and held, glide to the next one (not while you scroll) ----------
        let lastInput = -10, glideUntil = 0;
        const mark = () => { lastInput = now(); };
        const onKey = (e: KeyboardEvent) => { if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) mark(); };
        window.addEventListener("wheel", mark, { passive: true });
        window.addEventListener("touchstart", mark, { passive: true });
        window.addEventListener("keydown", onKey);
        const yOf = (s: number) => window.scrollY + track.getBoundingClientRect().top + s * vhNow();
        const glide = (s: number, dur: number) => {
          const y = yOf(s), l = getLenis();
          glideUntil = now() + dur + 0.2;
          if (l) l.scrollTo(y, { duration: dur, easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), force: true });
          else window.scrollTo({ top: y, behavior: "smooth" });
        };
        const jump = (j: number) => { mark(); glide(B[j] + 0.02, 1.1); };
        const onSeg = segs.map((b, j) => { const fn = () => jump(j); b.addEventListener("click", fn); return fn; });
        const autoAdvance = (s: number) => {
          const t = now();
          if (!labRef.current.auto || !playRef.current || document.hidden || t < glideUntil || t - lastInput < IDLE) return;
          if (s < 0 || s >= S_END) return;
          if (st.J < 0) { glide(B[0] + 0.02, 3.2); return; }                  // the intro plays as the page glides
          if (st.J < N - 1 && st.m[st.J] >= 1 && t - doneAt[st.J] > HOLD) glide(B[st.J + 1] + 0.02, 1.2);
        };

        let last = NaN, prevT = now();
        const tick = () => {
          const t = now(), dt = Math.min(0.1, t - prevT);
          prevT = t;
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, S_END + 1.3);
          if (!Number.isFinite(s)) return;
          if (s !== last) { last = s; renderIntro(s); }
          advanceClock(s, s >= 0 && s <= S_END + 0.5 ? dt : 0);
          renderSteps(s);
          photos.forEach((p) => { if (p.on) p.life.draw(t, dt, st.m[Math.max(st.J, 0)]); });
          autoAdvance(s);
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
          window.removeEventListener("wheel", mark);
          window.removeEventListener("touchstart", mark);
          window.removeEventListener("keydown", onKey);
          segs.forEach((b, j) => b.removeEventListener("click", onSeg[j]));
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
          <div className={`ax-stage lay-${lab.layout}`} data-stage>
            {/* the photos (layout A): one per step, behind everything */}
            {PHOTOS.map((src, i) => (
              <div key={src} className="lab-ph" data-photo aria-hidden>
                <div className="lab-plate" data-plate>
                  <div className="lab-img" style={{ backgroundImage: `url(${src})` }} />
                  {i === N - 1 && <canvas className="lab-fx" data-fx />}
                </div>
              </div>
            ))}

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

            <div className="lab-canvas lab-main" aria-hidden>
              <div className="hds">
                {LAB.map((h, i) => (
                  <div key={h.label} className="hd" data-hd>
                    <p className="lb"><b>{pad(i + 1)}</b>{h.label}</p>
                    <p className="tt">{h.title.join(" ")}</p>
                    <p className="sb">{h.sub}</p>
                  </div>
                ))}
              </div>
              <div className="win" data-win><AiWindow /></div>
            </div>

            <div className="lab-canvas lab-ui">
              <div className="rail" data-rail>
                {lab.auto && (
                  <button type="button" className="pp" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"}>
                    {playing ? <Pause size={11} fill="currentColor" strokeWidth={0} aria-hidden /> : <Play size={11} fill="currentColor" strokeWidth={0} aria-hidden />}
                  </button>
                )}
                {LAB.map((h, i) => (
                  <button key={h.label} type="button" className="seg" data-seg aria-label={`Step ${i + 1}, ${h.label}`}>
                    <span className="lb">{h.label}</span><i><b /></i>
                  </button>
                ))}
              </div>
              <div className="cta" data-cta><StartButton /></div>
            </div>

            {showLab && (
              <div className="lab-picker">
                <span className="nm">Layout</span>
                <button type="button" aria-pressed={lab.layout === "a"} onClick={() => choose({ ...lab, layout: "a" })}>A · Her night</button>
                <button type="button" aria-pressed={lab.layout === "b"} onClick={() => choose({ ...lab, layout: "b" })}>B · Centre stage</button>
                <span className="nm">Auto-advance</span>
                <button type="button" aria-pressed={lab.auto} onClick={() => choose({ ...lab, auto: true })}>On</button>
                <button type="button" aria-pressed={!lab.auto} onClick={() => choose({ ...lab, auto: false })}>Off</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
