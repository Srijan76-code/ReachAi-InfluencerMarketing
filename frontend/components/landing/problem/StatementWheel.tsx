"use client";

// Statement, then the dark problem and fix scene. References: tyshahello.win (a sentence that reveals word by word, picture pills,
// the last pill growing into the next scene), Wove's numbered arc and the owner's list video.
// Sections alternate light and dark (owner, Dec 2026): the statement is light, the problem and fix scene dark.
// One pinned scene on desktop, scrubbed with the scroll:
//   1. Statement (./Statement.tsx): three lines, the words come up one by one, the three pills open.
//   2. The last pill (the phone face-down) grows into the whole screen, then the picture goes dark: the page is now black
//      (with the soft top-corner glows).
//   3. Problem → fix, five pairs, as ONE continuous scroll (owner, Dec 2026: "no stopping feeling"). One clock `u` (scroll in
//      units from the pin) drives all three parts; a ticker turns it into everything on screen (./scene.ts): the dot ring, the words,
//      the little product pictures (./stage/Visuals.tsx), the arc and its counters. Nothing holds still or snaps, and
//      idle micro animations keep the scene alive even while the visitor is not scrolling.
// Phones and reduced motion: no pin; the plain statement, then the pairs as cards in a dark band.
import { Fragment, useEffect, useRef } from "react";
import { gsap, useGSAP, MEDIA, ScrollTrigger } from "@/lib/gsap";
import { N, PAIRS, PILLS, pad } from "./content";
import { Label, Title } from "./parts";
import { arcAt, clamp01, fixProgress, lerp, pairState, ringMood, smooth } from "./scene";
import { RingView, createExit, createRing } from "./stage/Ring";
import { createContent } from "./stage/Visuals";
import { createTitle } from "./stage/Title";
import { Header as JourneyTitle, JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { Icon, Sentence, StatementScene, WORDS_END, createFill, photo, updateStatement } from "./Statement";

const R = 340;      // arc radius, px
const STEP = 22;    // degrees between numbers on the arc
const ARC_X = 190;  // where the arc's rightmost point sits, px from the container's left edge

// Length of one pair in timeline units; 1 unit is SCROLL_PER_UNIT % of the screen height of scrolling.
const PER_PAIR = 6.5;
const SCROLL_PER_UNIT = 34;
const EXIT_AT = 0.5;     // after the last fix is in, the dial rests this long (units) before it opens
const EXIT_LEN = 4.6;    // units of scroll the ring takes to open into the journey's stone page (about 1.6 screens, no stop in it)
const LAND = 0.5;        // the sentence slows into its place over the last half screen of the rise (see the ticker)
const OVERLAP_VH = -11;  // where the statement scene starts against the hero's foot (negative: that much of a screen below it). The sentence is lifted by LAND/2 of a screen while it rises (see the ticker), so this keeps the same air under the portrait

// The arc and the dot field share one vertical centre, --cy: the middle of the screen, but never higher than 430px, so
// the title (which now ends at about 220px) always keeps a clear band of more than 100px above the arc's first visible point.
const ARC_MASK = "linear-gradient(to bottom, transparent 352px, #000 418px, #000 calc(var(--cy) + 150px), transparent calc(var(--cy) + 230px))";

// ticks around the arc: a long one at every number, four short ones between
const TICK_STEP = STEP / 5;
const TICKS = Array.from({ length: (N - 1) * 5 + 1 + 24 }, (_, k) => (k - 12) * TICK_STEP);

// The dark atmosphere (docs/DESIGN_PRINCIPLES.md §4): a slim, soft glow on the top edge right behind each heading, centred on it
// and as wide as it is plus a little. It belongs to the heading's own box, so it can never drift off it. Brightest on the top edge.
const HEAD_GLOW = "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.045) 42%, rgba(255,255,255,0.012) 75%, rgba(255,255,255,0) 100%)";
const HeadGlow = ({ extra }: { extra: number }) => (
  <span aria-hidden className="pointer-events-none absolute left-1/2 -top-[60px] -z-10 h-[230px] -translate-x-1/2" style={{ width: `calc(100% + ${extra}px)`, background: HEAD_GLOW }} />
);

const roll = (el: HTMLElement, v: number) => {   // v: 0 in place, 1 waiting below, -1 gone above
  el.style.transform = `translateY(${v * 100}%)`;
  el.style.opacity = String(1 - Math.min(1, Math.abs(v)));
};

export function StatementWheel() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`${MEDIA.motionOk}`, () => {
        const scene = root.current!.querySelector<HTMLElement>("[data-scene]")!;
        const light = scene.querySelector<HTMLElement>("[data-light]")!;
        const nums = gsap.utils.toArray<HTMLElement>("[data-num]", scene);
        const ticks = gsap.utils.toArray<HTMLElement>("[data-tick]", scene);
        const names = gsap.utils.toArray<HTMLElement>("[data-name]", scene);
        const counts = gsap.utils.toArray<HTMLElement>("[data-count-n]", scene);   // "01" … "05" top right
        const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", scene);       // "Problem", "The fix", per pair
        const arc = scene.querySelector<HTMLElement>("[data-arc]")!;
        const pointer = scene.querySelector<HTMLElement>("[data-pointer]")!;
        const progress = scene.querySelector<HTMLElement>("[data-prog]")!;
        const stage = scene.querySelector<HTMLElement>("[data-stage]")!;

        // ONE clock for everything (owner, Dec 2026: "the same scroll through the whole sentence"). `u` is the scroll in timeline units from the
        // moment the scene pins (negative while it is still arriving under the hero); one unit is SCROLL_PER_UNIT % of the screen height.
        // The words, the pill, the dark scene and the pairs are all straight-line functions of `u`, smoothed once. Before, the words crept
        // during the arrival and ran about twice as fast once pinned, the dark scene's tweens followed the raw scroll while the shape and the
        // pairs followed two differently smoothed clocks (that mismatch was the flicker when the problem page first appeared). Now nothing
        // runs on a clock of its own and nothing is a GSAP tween on the scroll.
        const unit = () => Math.max(1, (SCROLL_PER_UNIT / 100) * window.innerHeight);   // never 0 (a hidden or minimised window)
        const ENTRY = 100 / SCROLL_PER_UNIT;                // the arrival under the hero is one screen of scrolling
        const U_WORDS = -1.9;                               // the first word lights as the sentence comes up under the hero's foot
        const S_LEN = 6.2;                                  // units for the words clock to run 0 to 1
        const T_WORDS = U_WORDS + WORDS_END * S_LEN;        // the last word (and the last note) is fully in here
        const T_X = T_WORDS + 0.7;                          // the last pill starts to open a little after that: the sentence rests
        const X_LEN = 3;
        const T_PAIR = T_X + 0.95 * X_LEN;                  // the pairs start once the window is all but open (the page is already there in it)
        const END_PROG = N - 0.1;                           // the last fix is in by here; nothing changes after it
        const T_END = T_PAIR + END_PROG * PER_PAIR;
        const T_OUT = T_END + EXIT_AT;                      // the ring starts to open
        const T_DONE = T_OUT + EXIT_LEN;                    // the screen is stone; the scene lets go and the journey scrolls in

        // Dwells (owner, Dec 2026): the finished sentence, and the first problem, went by too fast to read at a normal scroll. A dwell is not a
        // stop: it adds scroll length around a moment, so the timeline slows smoothly into it and eases out again (a smoothstep, so the speed
        // never jumps), while the dots and the pen keep moving on their own time. `tau` is the timeline's own time, `u` the scroll; F maps
        // one to the other, and every clock below reads `tau`. Both dwells have the same shape, so the pause feels like one thing.
        const HOLDS = [
          { at: T_WORDS + 0.3, w: 0.9, e: 2.2 },          // the whole sentence, read at leisure
          { at: T_PAIR + 0.5, w: 1.0, e: 3.0 },           // the first problem, once the page is all there
        ];
        const EXTRA = HOLDS.reduce((a, h) => a + h.e, 0);
        const F = (t: number) => HOLDS.reduce((a, h) => a + h.e * smooth(h.at - h.w, h.at + h.w, t), t);
        const Finv = (uu: number) => {                      // F rises steadily, so a short bisection undoes it
          let lo = uu - EXTRA, hi = uu;
          for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (F(mid) < uu) lo = mid; else hi = mid; }
          return (lo + hi) / 2;
        };
        const SMOOTH = 9;                                   // the one smoothing, per second, on top of Lenis

        // The scene is held on screen by CSS `position: sticky`, not by a ScrollTrigger pin (the pin was the fast-scroll flicker: it switches the
        // scene to position:fixed from JS, and with `anticipatePin` it did so up to 500px early on a fast scroll, one frame away from the
        // sentence's own offset, so the sentence jumped up and slid back). The track is as tall as the scene plus its scroll, the scene
        // sticks inside it, and the browser does the holding on the compositor, with nothing to switch. `u` is read from the track's own box.
        const track = scene.parentElement as HTMLElement;
        const setTrack = () => { track.style.height = `${window.innerHeight + F(T_DONE) * unit()}px`; };
        const fill = createFill(scene);
        const sentenceBox = light.querySelector<HTMLElement>("[data-st-sentence]")!;
        let dead = false;                                   // set on cleanup, so a late fonts.ready cannot touch a scene that has gone
        const onRefresh = () => { if (dead) return; setTrack(); fill.invalidate(); sentenceBox.dataset.em = ""; fill.prepare(); };
        onRefresh();
        ScrollTrigger.addEventListener("refresh", onRefresh);
        void document.fonts?.ready.then(onRefresh);

        // the problem page's parts, each fading in a little after the one before (document order: the two heads, the dial, the names)
        const sentence = light.querySelector<HTMLElement>("[data-st-in]")!;
        const arrivals = gsap.utils.toArray<HTMLElement>("[data-head], [data-wheel], [data-names]", scene);

        // the scene driver: a pure function of `u`
        const ring = createRing(stage);
        const exit = createExit(scene, stage.querySelector<HTMLElement>("[data-field]")!);
        // the journey's title, lit inside the disc and held there until the journey's own stage sticks and takes over (see stage/Title.ts)
        const title = createTitle(track.querySelector<HTMLElement>("[data-title]")!, scene);
        const deskMq = window.matchMedia(JOURNEY_DESKTOP);
        const X_FULL = () => 1 + (0.5 * window.innerHeight / unit()) / EXIT_LEN;   // the last word is in half a screen after the disc fills it
        const content = createContent(stage, N);
        const rawU = () => -track.getBoundingClientRect().top / unit();   // read first in the tick, while the layout is clean
        let u = rawU(), last = 0, first = true;
        const tick = (time: number) => {
          const dt = Math.min(0.05, last ? time - last : 0.016);
          last = time;
          const target = rawU();
          if (!Number.isFinite(target)) return;
          const trackBottom = track.getBoundingClientRect().bottom;   // read now, while the layout is clean: 0 when the journey's stage sticks
          u += (target - u) * (1 - Math.exp(-dt * SMOOTH));
          const live = target > -ENTRY - 0.5 && target < F(T_DONE) + window.innerHeight / unit() + 0.5;     // on screen, or about to be
          if (!live && !first && Math.abs(target - u) < 1e-3) return;
          first = false;

          // the statement
          const tau = Finv(u);
          const S = clamp01((tau - U_WORDS) / S_LEN), E = clamp01((tau + ENTRY) / ENTRY), X = clamp01((tau - T_X) / X_LEN);
          const warm = E > 0.15 && X <= 0.002;                // the dark page is already laid out and painted (at a hair's opacity) before the window opens, so its first paint is not paid for mid-scroll
          updateStatement(light, S, E, X);
          // Landing: until it pins, the scene rises with the page at full speed and then stops dead, while the hero above keeps moving up.
          // That change of speed is the "friction" the owner saw. So the sentence slows into its place instead: over the last `LAND` of a
          // screen its speed falls in a straight line from the page's to zero (an offset of d^2 / 2·d0 from the centre), and before that
          // it keeps a constant lift of d0 / 2, which is out of sight below the screen. The speed never exceeds the page's, so there is no
          // bump. It follows the raw scroll (the scene's own motion), never the smoothed clock, so the two cannot disagree.
          const d = Math.max(0, -target * unit()), d0 = LAND * window.innerHeight;
          const ty = d < d0 ? (d * d) / (2 * d0) - d : -d0 / 2;
          sentence.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
          fill.update(X, warm);

          // the problem page, inside the window, fades in where it will stay (opacity only: nothing moves, so nothing can flicker)
          arrivals.forEach((el, i) => {
            const a = smooth(0, 1, (X - 0.45 - i * 0.05) / 0.4);
            el.style.visibility = a > 0 || warm ? "visible" : "hidden"; el.style.opacity = String(warm ? 0.002 : a);
          });
          const XO = clamp01((tau - T_OUT) / EXIT_LEN);       // 0 until the ring opens, 1 when the screen is stone
          const sa = smooth(0, 1, (X - 0.4) / 0.45) * (1 - smooth(0, 0.12, XO));   // the little picture and the dial melt away first, then the disc grows
          stage.style.visibility = sa > 0 || warm ? "visible" : "hidden"; stage.style.opacity = String(warm ? 0.002 : sa);

          const prog = Math.min(END_PROG, Math.max(0, (tau - T_PAIR) / PER_PAIR));
          const m = ringMood(prog, N);

          ring.draw({ time, m, k: prog, q: fixProgress(prog, N) });
          content.update(prog, time, dt);
          exit.update(XO);
          title.update((tau - T_OUT) / EXIT_LEN, X_FULL(), exit.geo(), deskMq.matches && trackBottom > 0.5);

          // names, counters and small labels roll up as the pairs hand over
          PAIRS.forEach((_, j) => {
            const s = pairState(j, prog, N);
            roll(names[j], s.name); roll(counts[j], s.name);
            roll(beats[j * 2], s.beatP); roll(beats[j * 2 + 1], s.beatF);
          });

          // the arc turns steadily, one number per pair; the number at the pointer is the biggest, its neighbours fade
          const at = arcAt(prog, N);
          const rot = -STEP * at;
          arc.style.transform = `rotate(${rot}deg)`;
          nums.forEach((n, i) => {
            const e = 1 - clamp01(Math.abs(i - at));
            n.style.opacity = String(lerp(0.22, 1, e));
            n.style.transform = `scale(${lerp(0.55, 1, e)})`;
          });
          ticks.forEach((t, k) => {
            const near = 1 - clamp01(Math.abs(TICKS[k] + rot) / 34);
            t.style.opacity = String(lerp(0.12, 0.85, near * near));
          });
          pointer.style.transform = `translate(-50%, -50%) scale(${1 + 0.9 * m})`;
          // a hairline under the name fills as the pair goes from problem to fix
          const idx = Math.min(N - 1, Math.max(0, Math.floor(prog)));
          const f = clamp01(prog - idx);
          progress.style.transform = `scaleX(${f})`;
          progress.style.opacity = String(smooth(0, 0.05, f) * (1 - smooth(0.95, 1, f)));
        };
        gsap.ticker.add(tick);
        tick(0);


        return () => {
          gsap.ticker.remove(tick);
          ring.dispose();
          exit.dispose();
          title.dispose();
          content.dispose();
          dead = true;
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          track.style.height = "";
        };
      });

      return () => mm.revert();
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section ref={root} aria-labelledby="ps-title" className="-mt-[var(--lp-overlap)] motion-reduce:mt-0" style={{ "--lp-overlap": `${OVERLAP_VH}vh` } as React.CSSProperties}>
      {/* Desktop, motion allowed: one pinned scene */}
      <div data-track>
      <div data-scene aria-hidden className="lp-ps sticky top-0 z-[2] h-screen overflow-hidden motion-reduce:hidden">
        {/* 1 · statement (light) */}
        <div data-light className="lp-container relative h-full" style={{ "--cy": "var(--ps-light-cy)" } as React.CSSProperties}>
          <StatementScene />
        </div>

        {/* 2 · a window that opens from the last pill (owner's pick, Dec 2026: "window reveal"). The window holds the last pill's picture
            (which fades to nothing as it opens) over the real problem and fix page at pure black, already laid out where it will stay,
            so opening the window can never move or swap anything: at the end the screen is the dark page itself. */}
        <div data-fill className="pointer-events-none absolute inset-0 overflow-hidden" style={{ visibility: "hidden", background: "#000" }}>
          <div data-fill-img className="absolute will-change-transform" style={{ transformOrigin: "50% 50%", ...photo(PILLS.zero) }} />
          <div className="lp-dark pointer-events-none absolute inset-0 !bg-transparent">
            <div className="lp-container relative h-full" style={{ "--cy": "var(--ps-cy)" } as React.CSSProperties}>
              {/* top left: label and title */}
              <div data-head className="invisible absolute left-[var(--sx)] top-[60px] isolate flex flex-col gap-4">
                <HeadGlow extra={220} />
                <Label>Problem &amp; fix</Label>
                <Title />
              </div>

              {/* top right: which beat, and how far through */}
              <div data-head className="invisible absolute right-[var(--sx)] top-[60px] isolate flex items-center gap-4 text-[12px] font-medium uppercase tracking-[0.08em]">
                <HeadGlow extra={200} />
                <div className="relative h-[14px] w-[64px] overflow-hidden text-right">
                  {PAIRS.map((p) => (
                    <Fragment key={p.name}>
                      <span data-beat className="absolute inset-0 text-[var(--lp-ink-sub)]">Problem</span>
                      <span data-beat className="absolute inset-0 text-[var(--lp-ink)]">The fix</span>
                    </Fragment>
                  ))}
                </div>
                <span className="h-px w-8 bg-[var(--lp-line-strong)]" />
                <div className="flex tabular-nums text-[var(--lp-ink)]">
                  <span className="relative h-[14px] w-[16px] overflow-hidden">
                    {PAIRS.map((_, i) => (
                      <span key={i} data-count-n className="absolute inset-0">{pad(i + 1)}</span>
                    ))}
                  </span>
                  <span className="text-[var(--lp-ink-sub)]">&nbsp;/ {pad(N)}</span>
                </div>
              </div>

              {/* the numbered arc (Wove), vertically centred; faded out before it can reach the title.
                  It turns steadily with the scroll, with a ring of ticks like a dial; the pointer dot swells while a fix shows. */}
              <div className="absolute inset-0 max-[767px]:hidden" style={{ maskImage: ARC_MASK, WebkitMaskImage: ARC_MASK }}>
                <div data-wheel className="invisible absolute" style={{ left: ARC_X - R, top: "var(--cy)" }}>
                  <svg className="absolute overflow-visible" style={{ left: -R, top: -R, width: R * 2, height: R * 2 }} aria-hidden>
                    <circle cx={R} cy={R} r={R} fill="none" stroke="var(--lp-line-strong)" strokeWidth={1} />
                  </svg>
                  <span data-pointer className="absolute size-2 rounded-full bg-[var(--lp-ink)] shadow-[0_0_14px_2px_rgba(214,211,202,0.35)]" style={{ left: R, top: 0, transform: "translate(-50%, -50%)" }} />
                  <div data-arc className="absolute left-0 top-0">
                    {TICKS.map((a, k) => {
                      const major = Math.abs(a / STEP - Math.round(a / STEP)) < 1e-6;
                      const len = major ? 12 : 5;
                      return (
                        <div key={k} className="absolute left-0 top-0" style={{ transform: `rotate(${a}deg)` }}>
                          <span data-tick className="absolute h-px bg-[var(--lp-ink)]" style={{ left: R - len / 2 + (major ? 8 : 4), top: 0, width: len }} />
                        </div>
                      );
                    })}
                    {PAIRS.map((p, i) => (
                      <div key={p.name} className="absolute left-0 top-0" style={{ transform: `rotate(${i * STEP}deg)` }}>
                        <span
                          data-num
                          className="absolute origin-left -translate-y-1/2 text-[64px] font-medium leading-none tracking-[-0.04em] tabular-nums text-[var(--lp-ink)]"
                          style={{ left: R + 24, top: 0 }}
                        >
                          {pad(i + 1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* beside the current number: the problem's name, with a hairline that fills as the pair moves to its fix */}
              <div data-names className="invisible absolute w-[200px] -translate-y-1/2 max-[1099px]:hidden" style={{ left: ARC_X + 120, top: "var(--cy)" }}>
                <div className="relative h-[24px] overflow-hidden">
                  {PAIRS.map((p) => (
                    <p key={p.name} data-name className="absolute inset-0 text-[16px] font-medium leading-[24px] text-[var(--lp-ink)]">{p.name}</p>
                  ))}
                </div>
                <span data-prog className="mt-2 block h-px w-[120px] origin-left bg-[var(--lp-ink)]" />
              </div>

              {/* the field: centred on the right third line of the content area, vertically centred */}
              <div
                className="absolute left-[var(--fx)] top-[var(--cy)] -translate-x-1/2 -translate-y-1/2"
              >
                <div data-stage className="invisible">
                  <RingView />
                </div>
              </div>
            </div>
          </div>
          <div data-fill-icon className="absolute"><Icon id="zero" fit /></div>
        </div>

        {/* 3 · the ring opens into the journey (owner's pick, Dec 4; only the reveal, no swelling dial): a stone disc grows from the ring's
            centre; at the end the screen is the journey's own stone and the scene lets go. Driven by `exit` (stage/Ring.tsx). */}
        <div data-exit className="pointer-events-none absolute rounded-full will-change-transform" style={{ visibility: "hidden", background: "var(--lp-bg)", transform: "scale(0)" }} />
      </div>
      {/* the journey's title, held on screen from the ring opening until the journey's own stage takes over (zero height, sticky, above the scene) */}
      <div data-title aria-hidden className="pointer-events-none sticky top-0 z-[3] h-0 motion-reduce:hidden">
        <div className="jn" style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 0, transformOrigin: "0 0", visibility: "hidden", background: "transparent" }}>
          <JourneyTitle />
        </div>
      </div>
      </div>

      {/* Phones and reduced motion; also what screen readers read on desktop */}
      <div className="sr-only motion-reduce:not-sr-only">
        <div data-flow className="lp-container flex flex-col gap-12 py-24 md:py-32">
          <Sentence className="text-[clamp(34px,6.2vw,92px)]" />
        </div>
        <div className="lp-dark py-24 md:py-32">
          <div className="lp-container flex flex-col gap-12">
            <div className="flex flex-col gap-4">
              <Label />
              <Title id="ps-title" />
            </div>
            <ol className="flex flex-col gap-12 md:gap-16">
              {PAIRS.map((p, i) => (
                <li key={p.name} className="relative md:grid md:grid-cols-2">
                  <div className="rounded-[32px] sq bg-[var(--lp-paper)] p-6 pb-16 text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)] md:p-8">
                    <p className="mb-4 text-[12px] font-medium tabular-nums tracking-[0.08em] text-[var(--lp-ink-sub)]">
                      {pad(i + 1)} / {pad(N)}
                    </p>
                    <h3 className="mb-2 text-lg font-medium tracking-[-0.01em]">{p.name}</h3>
                    <p className="text-[15px] leading-[1.45] text-[var(--lp-ink-sub)]">{p.problem}</p>
                  </div>
                  <div className="relative -mt-12 ml-6 rounded-[32px] sq bg-[var(--lp-btn)] p-6 text-[var(--lp-btn-ink)] md:mt-8 md:-ml-12 md:p-8">
                    <h4 className="mb-2 text-lg font-medium tracking-[-0.01em]">Fix</h4>
                    <p className="text-[15px] leading-[1.45] text-[#3d3c38]">{p.fix}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
