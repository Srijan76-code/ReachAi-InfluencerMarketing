"use client";

// "Use ReachAI from the AI you already use". Dec 9 redesign from three research reports (docs/plans/use-it-from-your-ai-design-research.md,
// "Dec 9"): the owner judged the photo-led version not award level. What the research agreed on, and what this builds:
//   - ONE object that keeps its place and changes state: the window of "your AI" (Window.tsx), large, the conversation as the content
//     (Granola, Zapier MCP, Apple's pinned product). It replaces four separate photos with four small cards.
//   - Scroll picks the step; TIME plays the step's beats once it is on (Zapier, Sentry, Apple's timed galleries, NRK). So the story plays
//     by itself, a fast scroller goes fast, and the page is never moved for you. Going back up shows a step finished.
//   - Uneven beats (Ask, the longest), shorter pins (about 6.4 screens with the intro, was 9.6), and wayfinding: a rail with the four
//     steps that fills as each plays, and scrolls to a step when clicked.
//   - The same pure black, slim top-edge glow and colours as the problem and fix page (HEAD_GLOW in problem/StatementWheel.tsx, .lp-dark).
//     No photos, no window frame: the conversation sits on the page itself, in one surface colour.
//   - Automatic AND scroll-driven (owner, Dec 9): the steps go 1, 2, 3, 4 by themselves once you reach the section, and scrolling moves
//     them too (down skips ahead, up goes back). The page itself is never moved for you: the step follows a "story position" that is
//     the scroll position, pushed ahead by the clock when a step has played and held.
// Index (owner's pick, Dec 9; "Thread", one growing chat in the middle, was not picked): the four steps as a numbered list on the left
// (the step that is on opens for its sentence and its line fills as it plays), the conversation open on the right (Linear, Stripe).
// The intro (the wire from the road lighting the title) is unchanged and still scrubbed by scroll.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-ref";
import { clamp, eq, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { AX, INTRO, LAB, N, pad } from "./content";
import { osmo, out, sm } from "./ease";
import { AgentsStack, StartButton } from "./parts";
import { AiWindow, drawWindow, type WinState } from "./Window";
import "./agents.css";

const W = 1280;
// ---- the scroll clock, in screens since the stage pinned (s < 0 while it is still rising) ----
const WIRE = [-0.45, 0.2] as const;               // the wire is drawn across from the left edge into the first letter
const LIGHT = [0.2, 1.0] as const;                // the light runs through the title, left to right
const GONE = [1.25, 1.7] as const;                // it holds, then goes out of focus
const ENTER = [1.45, 2.0] as const;               // the window and the first words come up, under the top glow
/** where each step starts, and how much scroll it owns (uneven: Ask is the longest) */
const B = [2.0, 3.1, 3.9, 5.1];
const LEN = [1.1, 0.8, 1.2, 1.3];
const S_END = B[N - 1] + LEN[N - 1];
// ---- the time clock: how long each step's beats take once it is on ----
const DUR = [5.4, 6.4, 7.6, 8.0];
const HOLD = 1.8;
const ROW = 72, OPEN = 56;                        // Index: one step of the list, and the room its sentence takes when it is on                                 // a finished step holds this long before the next one starts by itself
const DIM = [70, 69, 65], INK = [214, 211, 202];   // the title lights up to the dark page's ink (--lp-ink)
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
        const win = stage.querySelector<HTMLElement>("[data-win]")!;
        const aw = win.querySelector<HTMLElement>("[data-aw]")!;
        const heads = Array.from(stage.querySelectorAll<HTMLElement>("[data-hd]"));
        const rail = stage.querySelector<HTMLElement>("[data-rail]")!;
        const segs = Array.from(rail.querySelectorAll<HTMLElement>("[data-seg]"));
        const fills = segs.map((b) => b.querySelector<HTMLElement>("i b")!);
        const cta = stage.querySelector<HTMLElement>("[data-cta]")!;
        const glow = stage.querySelector<HTMLElement>("[data-glow]")!;

        let wireEnd = 0, wireY = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const measure = () => {
          track.style.height = `${vhNow() * (1 + S_END)}px`;
          const sw = stage.clientWidth, sh = stage.clientHeight;
          const SC = Math.min(sw / W, sh / 720);
          stage.style.setProperty("--k", SC.toFixed(4));
          stage.style.setProperty("--ct", `${((sh - 720 * SC) / 2).toFixed(1)}px`);
          stage.style.setProperty("--cl", `${((sw - W * SC) / 2).toFixed(1)}px`);
          const sr = stage.getBoundingClientRect(), u = letters[0].getBoundingClientRect();
          wireEnd = u.left - sr.left - 10 * SC;
          wireY = u.top - sr.top + u.height * 0.56;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${sw} ${sh}`);
          wire.setAttribute("d", `M0 ${wireY.toFixed(2)}H${wireEnd.toFixed(2)}`);
          wire.style.strokeWidth = `${Math.max(1.5, 2.5 * SC).toFixed(2)}px`;
          spark.style.top = `${wireY.toFixed(1)}px`;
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
          // its soft left glow goes with the words, so only the top glow is left when the window comes up
          intro.style.opacity = (1 - out(seg(s, GONE[0] + 0.1, GONE[1] + 0.2))).toFixed(3);
          vis(intro, s < GONE[1] + 0.2);
        };

        // ---------- the steps: the story position picks the step, time plays it ----------
        const st: WinState = { J: -1, prev: -1, sw: 1, m: [0, 0, 0, 0] };
        let tSwitch = -10;
        // the story position (screens, like s): it moves with the scroll and is pushed ahead by the clock; never behind the scroll
        let v = -10, lastS = NaN, glideTo = NaN, glideUntil = 0;
        const doneAt = [0, 0, 0, 0];
        // development only: a capture script can set the clock (window.__axT, seconds) to render a smooth video frame by frame
        const now = () => {
          const o = process.env.NODE_ENV === "development" ? (window as unknown as { __axT?: number }).__axT : undefined;
          return typeof o === "number" ? o : performance.now() / 1000;
        };
        const stepOf = (s: number) => { let j = -1; for (let i = 0; i < N; i++) if (s >= B[i]) j = i; return j; };
        const story = (s: number) => {
          const t = now();
          if (!Number.isFinite(lastS)) lastS = s;
          v += s - lastS;
          lastS = s;
          if (t < glideUntil) v = glideTo;                                    // a click on an earlier step: go there as the page glides
          else if (s < ENTER[0] + 0.3) v = s;                                 // above the steps: only the scroll counts
          else {
            v = Math.max(v, s);
            if (s >= ENTER[1] - 0.15 && v < B[0] + 0.02) v = B[0] + 0.02;     // the first step starts once the window is up
            const J = st.J;                                                    // a finished step holds, then the next one starts
            if (J >= 0 && J < N - 1 && st.m[J] >= 1 && t - doneAt[J] > HOLD && !document.hidden && s <= S_END) v = Math.max(v, B[J + 1] + 0.02);
          }
          v = Math.min(v, S_END);
          return v;
        };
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
          // the top glow comes up with the words; the window
          glow.style.opacity = enter.toFixed(3);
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
          const railOn = enter;                                            // the list stays; the button comes under it at the end
          focus(rail, railOn, (1 - railOn) * 8, 0);
          rail.style.pointerEvents = railOn > 0.5 ? "auto" : "none";
          segs.forEach((b, j) => b.classList.toggle("on", j === J));
          {
            // the list opens under the step that is on, for its sentence; the steps below it move down (and close again as it moves on)
            const e = st.prev < 0 || J < 0 ? 1 : eq(clamp(since / 0.55));
            const open = (k: number) => (k === hJ ? e : k === st.prev && st.prev !== hJ ? 1 - e : 0);
            let y = 0;
            segs.forEach((b, k) => { b.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`; y += ROW + OPEN * open(k); });
          }
          fills.forEach((b, j) => { b.style.transform = `scaleX(${(j < J ? 1 : j > J ? 0 : st.m[j]).toFixed(4)})`; });
          focus(cta, end, (1 - end) * 10, (1 - end) * 6);
          cta.style.pointerEvents = end > 0.5 ? "auto" : "none";
        };

        // ---------- the steps list: a click shows that step (a later one at once; an earlier one scrolls the page back to it) ----------
        const jump = (j: number) => {
          const target = B[j] + 0.02, s = lastS;
          if (target >= s) { v = target; return; }
          glideTo = target;
          glideUntil = now() + 1.2;
          const y = window.scrollY + track.getBoundingClientRect().top + target * vhNow(), l = getLenis();
          if (l) l.scrollTo(y, { duration: 1.1, easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), force: true });
          else window.scrollTo({ top: y, behavior: "smooth" });
        };
        const onSeg = segs.map((b, j) => { const fn = () => jump(j); b.addEventListener("click", fn); return fn; });

        let last = NaN, prevT = now();
        const tick = () => {
          const t = now(), dt = Math.min(0.1, t - prevT);
          prevT = t;
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, S_END + 1.3);
          if (!Number.isFinite(s)) return;
          if (s !== last) { last = s; renderIntro(s); }
          advanceClock(story(s), s >= 0 && s <= S_END + 0.5 ? dt : 0);
          renderSteps(s);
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
          segs.forEach((b, j) => { b.removeEventListener("click", onSeg[j]); b.style.transform = ""; });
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
          <div className="ax-stage lay-index" data-stage>
            {/* the dark page's slim glow on the top edge, centred on the words (as on the problem and fix page) */}
            <span className="ax-glow" data-glow aria-hidden />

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
              <p className="ihd">{AX.label}</p>
              <div className="win" data-win><AiWindow /></div>
            </div>

            <div className="lab-canvas lab-ui">
              <div className="rail" data-rail>
                {LAB.map((h, i) => (
                  <button key={h.label} type="button" className="seg" data-seg aria-label={`Step ${i + 1}, ${h.label}`}>
                    <i><b /></i>
                    <span className="row"><span className="n">{pad(i + 1)}</span><span className="t">{h.title.join(" ")}</span></span>
                    <span className="sd" data-hd>{h.sub}</span>
                  </button>
                ))}
              </div>
              <div className="cta" data-cta><StartButton /></div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
