"use client";

// Statement, then the dark problem and fix scene. References: tyshahello.win (a statement with pills that grows
// into the next scene), the owner's circles image, Wove's numbered arc and the owner's list video.
// Sections alternate light and dark (owner, Dec 2026): the statement is light, the problem and fix scene dark.
// One pinned scene on desktop, all scrubbed:
//   1. Statement: words go from grey to ink, pill numbers count up.
//   2. The dark "0" pill grows until it fills the screen; the page is now dark.
//   3. Problem → fix on black: the circles arrive once, the numbered arc turns with the scroll (no snapping),
//      each pair holds for a stretch of scrolling, and the words change in one of four ways (`CIRCLE_MODES`,
//      compared on localhost, then keep one).
// Phones and reduced motion: no pin; the light statement, then the pairs as cards in a dark band.
import { useEffect, useRef, useState } from "react";
import { Eye, Heart } from "lucide-react";
import { gsap, useGSAP, MEDIA, ScrollTrigger } from "@/lib/gsap";
import { N, PAIRS, STATEMENT, STATEMENT_CAPTION, STATEMENT_TEXT, pad, type Token } from "./content";
import { Label, Title } from "./parts";

// Colours inside the dark scene come from the .lp-dark tokens.
const PROB = "bg-[var(--lp-paper)] text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)]";
const PROB_SUB = "text-[var(--lp-ink-sub)]";
const FIX = "bg-[var(--lp-btn)] text-[var(--lp-btn-ink)]";
const FIX_SUB = "text-[#3d3c38]";
// The soft shadow where the fix circle overlaps the problem circle. Its position (--sx, --sy) follows the orbit,
// so it is always on the side facing the problem circle.
const SHADE = "radial-gradient(circle at var(--sx, 3%) var(--sy, 34%), rgba(0,0,0,.5) 0%, rgba(40,40,40,.18) 22%, transparent 42%)";

// The fix circle orbits the problem circle as you scroll, turning the same way as the arc: from lower right
// (first pair) up toward the right (last pair), never over the problem text. Distance between centres, in circle sizes.
const ORBIT_D = 0.8;
const ORBIT = [38, 31, 24, 17, 10]; // degrees per pair (0 = straight right, positive = below); stays clear of the problem text

const R = 340;      // arc radius, px
const STEP = 22;    // degrees between numbers on the arc
const ARC_X = 220;  // where the arc's rightmost point sits, px from the stage's left edge

// How the circles change from one pair to the next. The owner compares these on localhost and keeps one.
// Research notes: docs/LANDING_PAGE.md.
export const CIRCLE_MODES = [
  { id: "lines", name: "Mask rise" },   // each word rises out of its own mask (SplitText-style editorial reveal)
  { id: "blur", name: "Blur focus" },   // old words blur and lift away, new ones sharpen into place
  { id: "flip", name: "Flip" },         // words turn over in 3D, like a split-flap board
  { id: "iris", name: "Iris" },         // each pair opens as a circle from the point where the circles touch
] as const;
type Mode = (typeof CIRCLE_MODES)[number]["id"];

// Text split into words, so each word can move on its own. With `mask`, every word sits in a clipping box.
function Words({ text, mask }: { text: string; mask: boolean }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className={`inline-block align-top ${mask ? "overflow-hidden pb-[0.12em] -mb-[0.12em]" : ""}`}>
          <span data-w className="inline-block will-change-transform">{w}</span>
          {"\u00a0"}
        </span>
      ))}
    </>
  );
}

function Pill({ t }: { t: Extract<Token, object> }) {
  const zero = t.pill === "zero";
  return (
    <span
      data-token
      data-pill={t.pill}
      className={`mx-[0.12em] inline-flex -translate-y-[0.06em] items-center gap-[0.18em] rounded-full align-middle font-medium tracking-[-0.01em] ${
        zero
          ? "h-[0.9em] min-w-[1.6em] justify-center bg-[#000] px-[0.4em] text-[0.62em] text-[#d6d3ca]"
          : "h-[0.86em] bg-[var(--lp-paper)] px-[0.34em] text-[0.42em] text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)]"
      }`}
    >
      {t.pill === "views" && <Eye className="size-[0.8em]" strokeWidth={1.75} aria-hidden />}
      {t.pill === "likes" && <Heart className="size-[0.8em]" strokeWidth={1.75} aria-hidden />}
      <span data-count={zero ? undefined : t.value} className="tabular-nums">
        {t.value}
      </span>
    </span>
  );
}

function Statement() {
  return (
    <p className="text-[clamp(34px,6.2vw,92px)] font-medium leading-[1.08] tracking-[-0.04em] text-[var(--lp-ink)]">
      {STATEMENT.map((line, i) => (
        <span key={i} className="block">
          {line.map((t, j) =>
            typeof t === "string" ? (
              <span key={j} data-token className="inline-block whitespace-pre">
                {t}{" "}
              </span>
            ) : (
              <Pill key={j} t={t} />
            ),
          )}
        </span>
      ))}
    </p>
  );
}

function StatementFoot() {
  return (
    <div className="grid gap-6 border-t border-[var(--lp-ink)] pt-6 md:grid-cols-2">
      <p className="text-[11px] font-medium uppercase leading-[1.6] tracking-[0.08em] text-[var(--lp-ink)]">
        {STATEMENT_CAPTION[0]}
        <br />
        <span className="text-[var(--lp-ink-sub)]">{STATEMENT_CAPTION[1]}</span>
      </p>
      <p className="max-w-[44ch] text-[18px] leading-[1.5] text-[var(--lp-ink)]">{STATEMENT_TEXT}</p>
    </div>
  );
}

// "48.2k" → 48.2 and back, for counting up
const parse = (v: string) => parseFloat(v);
const fmt = (n: number, v: string) => (v.endsWith("k") ? `${n.toFixed(1)}k` : String(Math.round(n)));

// localhost only: a small switcher to compare the circle animations (`?circles=fade|sweep|grow` works anywhere)
function useMode(): [Mode, (m: Mode) => void, boolean] {
  const [mode, setMode] = useState<Mode>("lines");
  const [local, setLocal] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("circles");
    if (CIRCLE_MODES.some((m) => m.id === q)) setMode(q as Mode);
    setLocal(["localhost", "127.0.0.1"].includes(window.location.hostname));
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    const url = new URL(window.location.href);
    url.searchParams.set("circles", m);
    window.history.replaceState(null, "", url);
  };
  return [mode, pick, local];
}

export function StatementWheel() {
  const [mode, pick, local] = useMode();
  return (
    <>
      <Scene key={mode} mode={mode} />
      {local && (
        <div
          role="group"
          aria-label="Circle animation"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--lp-line-strong)] bg-[var(--lp-paper)] p-1 text-[13px] font-medium shadow-[var(--lp-shadow)]"
        >
          <span className="px-3 text-[var(--lp-ink-sub)]">Circles</span>
          {CIRCLE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => pick(m.id)}
              aria-pressed={mode === m.id}
              className="rounded-full px-3 py-1.5 text-[var(--lp-ink-sub)] transition-colors aria-pressed:bg-[var(--lp-btn)] aria-pressed:text-[var(--lp-btn-ink)]"
            >
              {m.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function Scene({ mode }: { mode: Mode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        const hero = document.querySelector<HTMLElement>(".lp-hero");
        if (hero) {
          gsap.to(hero, { opacity: 0.35, scale: 0.97, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        }
      });

      // Phones: the statement simply lights up as it scrolls past.
      mm.add(`${MEDIA.motionOk} and ${MEDIA.mobile}`, () => {
        gsap.fromTo("[data-flow] [data-token]", { opacity: 0.15 }, {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: "[data-flow]", start: "top 75%", end: "top 15%", scrub: true },
        });
      });

      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
        const scene = root.current!.querySelector<HTMLElement>("[data-scene]")!;
        const zero = scene.querySelector<HTMLElement>('[data-pill="zero"]')!;
        const tokens = gsap.utils.toArray<HTMLElement>("[data-light] [data-token]");
        const probs = gsap.utils.toArray<HTMLElement>("[data-prob]");
        const fixes = gsap.utils.toArray<HTMLElement>("[data-fix]");
        const names = gsap.utils.toArray<HTMLElement>("[data-name]");
        const nums = gsap.utils.toArray<HTMLElement>("[data-num]");

        // the flood layer starts exactly on the "0" pill (measured again on every refresh)
        const fromPill = () => {
          const b = scene.getBoundingClientRect();
          const r = zero.getBoundingClientRect();
          return `inset(${r.top - b.top}px ${b.right - r.right}px ${b.bottom - r.bottom}px ${r.left - b.left}px round ${r.height / 2}px)`;
        };

        gsap.set(nums.slice(1), { opacity: 0.22, scale: 0.55 });

        const T_FLOOD = 1.5;               // the statement holds a while before the pill floods
        const T_SCENE = T_FLOOD + 0.8;
        const T_PAIR = T_SCENE + 0.9;      // first pair settled
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene,
            pin: true,
            scrub: 1,                      // follows the scroll with about a second of smoothing; no snapping
            end: () => `+=${(N + 3) * 100}%`,
            invalidateOnRefresh: true,
          },
        });

        // 1 · statement: words light up, pill numbers count up
        tl.fromTo(tokens, { opacity: 0.15 }, { opacity: 1, stagger: 0.08, duration: 0.3 }, 0);
        scene.querySelectorAll<HTMLElement>("[data-count]").forEach((el, i) => {
          const v = el.dataset.count!;
          const o = { n: 0 };
          tl.to(o, { n: parse(v), duration: 0.5, onUpdate: () => (el.textContent = fmt(o.n, v)) }, 0.2 + i * 0.3);
        });

        // 2 · the "0" pill floods the screen: light to dark
        tl.set("[data-flood]", { autoAlpha: 1 }, T_FLOOD)
          .set(zero, { opacity: 0 }, T_FLOOD)
          .fromTo("[data-flood]", { clipPath: fromPill }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.8, ease: "power2.in" }, T_FLOOD);

        // 3 · the problem and fix scene arrives on black, once
        tl.fromTo("[data-head], [data-wheel], [data-names]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.4 }, T_SCENE)
          .fromTo("[data-prob-circle]", { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power2.out" }, T_SCENE + 0.1)
          .fromTo("[data-fix-circle]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, T_SCENE + 0.25);

        // the orbit: one number (the angle) drives the fix circle's position and its shade
        const fix = scene.querySelector<HTMLElement>("[data-fix-circle]")!;
        const size = () => scene.querySelector<HTMLElement>("[data-prob-circle]")!.offsetWidth;
        const orbit = { a: ORBIT[0] + 30, d: ORBIT_D * 1.35 };
        const place = () => {
          const r = (orbit.a * Math.PI) / 180;
          const d = orbit.d * size();
          gsap.set(fix, { x: Math.cos(r) * d, y: Math.sin(r) * d });
          fix.style.setProperty("--sx", `${50 - 50 * Math.cos(r)}%`);
          fix.style.setProperty("--sy", `${50 - 50 * Math.sin(r)}%`);
        };
        place();
        tl.fromTo(orbit, { a: ORBIT[0] + 30, d: ORBIT_D * 1.35 }, { a: ORBIT[0], d: ORBIT_D, duration: 0.7, ease: "power3.out", onUpdate: place, immediateRender: false }, T_SCENE + 0.25)
          .fromTo("[data-ring]", { strokeDashoffset: 1 }, { strokeDashoffset: 1 - 1 / N, duration: 0.7, ease: "power2.out" }, T_SCENE + 0.3);

        // how words leave, arrive and rest, per mode (iris moves whole layers; its names use the mask rise)
        const text = mode === "iris" ? "lines" : mode;
        // Every state is complete (y and yPercent both given) and every tween is a fromTo: when the page re-measures
        // (resize, fonts), GSAP never re-reads a half-moved word and stacks offsets (the mask rise bug).
        const OUT = { lines: { y: 0, yPercent: -110 }, blur: { opacity: 0, filter: "blur(10px)", y: -10 }, flip: { opacity: 0, rotationX: 90 } }[text];
        const IN = { lines: { y: 0, yPercent: 110 }, blur: { opacity: 0, filter: "blur(10px)", y: 10 }, flip: { opacity: 0, rotationX: -90 } }[text];
        const REST = { lines: { y: 0, yPercent: 0 }, blur: { opacity: 1, filter: "blur(0px)", y: 0 }, flip: { opacity: 1, rotationX: 0 } }[text];
        const words = (el: Element) => el.querySelectorAll("[data-w]");
        const OUT_STAGGER = text === "lines" ? 0.008 : 0.004;
        const swap = (from: Element, to: Element, at: number) =>
          // Masked words may cross, so the circle is never empty. Unmasked words (blur, flip) wait until every old word
          // has gone: the old and new texts differ in length, so their words sit in different places.
          tl.fromTo(words(from), { ...REST }, { ...OUT, stagger: OUT_STAGGER, duration: 0.26, ease: "power2.in", immediateRender: false }, at)
            .fromTo(words(to), { ...IN }, { ...REST, stagger: 0.01, duration: 0.36, ease: "power3.out", immediateRender: false },
              at + (text === "lines" ? 0.07 : 0.26 + OUT_STAGGER * words(from).length));

        // pairs not yet shown start hidden
        for (let i = 1; i < N; i++) {
          gsap.set(words(names[i]), IN);
          if (mode === "iris") {
            gsap.set(probs[i], { clipPath: "circle(0% at 86% 74%)" });
            gsap.set(fixes[i], { clipPath: "circle(0% at 12% 28%)" });
          } else {
            gsap.set([...words(probs[i]), ...words(fixes[i])], IN);
          }
        }

        let last = T_PAIR;
        for (let i = 1; i < N; i++) {
          const at = T_PAIR + (i - 1) + 0.15;   // one unit of scrolling per pair: change, then hold
          last = at;
          if (mode === "iris") {
            tl.fromTo(probs[i], { clipPath: "circle(0% at 86% 74%)" }, { clipPath: "circle(142% at 86% 74%)", duration: 0.5, ease: "power2.inOut", immediateRender: false }, at)
              .fromTo(fixes[i], { clipPath: "circle(0% at 12% 28%)" }, { clipPath: "circle(142% at 12% 28%)", duration: 0.5, ease: "power2.inOut", immediateRender: false }, at + 0.08);
          } else {
            swap(probs[i - 1], probs[i], at);
            swap(fixes[i - 1], fixes[i], at + 0.05);
          }
          swap(names[i - 1], names[i], at);
          const ir = { immediateRender: false };
          // the arc turns all the time, like a dial following the scroll; the current number grows
          tl.fromTo("[data-arc]", { rotation: -(i - 1) * STEP }, { rotation: -i * STEP, duration: 1, ...ir }, at - 0.35)
            .fromTo(nums[i - 1], { opacity: 1, scale: 1 }, { opacity: 0.22, scale: 0.55, duration: 0.45, ...ir }, at - 0.1)
            .fromTo(nums[i], { opacity: 0.22, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.45, ...ir }, at)
            // the circles: the fix circle keeps orbiting with the scroll, the ring fills, the problem circle breathes
            .fromTo(orbit, { a: ORBIT[i - 1], d: ORBIT_D }, { a: ORBIT[i], d: ORBIT_D, duration: 1, onUpdate: place, ...ir }, at - 0.35)
            .fromTo("[data-ring]", { strokeDashoffset: 1 - i / N }, { strokeDashoffset: 1 - (i + 1) / N, duration: 0.6, ease: "power2.inOut", ...ir }, at)
            .fromTo("[data-prob-circle]", { scale: 1 }, { scale: 0.965, duration: 0.2, ease: "power2.out", ...ir }, at)
            .fromTo("[data-prob-circle]", { scale: 0.965 }, { scale: 1, duration: 0.4, ease: "power2.inOut", ...ir }, at + 0.2);
        }
        tl.to({}, { duration: 0.9 }, last + 0.65);   // the last pair holds before the page moves on
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [mode] },
  );

  return (
    <section ref={root} aria-labelledby="ps-title">
      {/* Desktop, motion allowed: one pinned scene */}
      <div data-scene aria-hidden className="relative hidden h-screen overflow-hidden md:block md:motion-reduce:hidden">
        {/* 1 · statement (light) */}
        <div data-light className="lp-container relative h-full">
          <span className="pointer-events-none absolute left-1/2 top-0 h-[22%] w-px bg-[var(--lp-line)]" />
          <span className="pointer-events-none absolute bottom-0 left-1/2 top-[66%] w-px bg-[var(--lp-line)]" />
          <div className="absolute inset-x-[72px] top-[112px]">
            <Label>01 / 02 · Statement</Label>
          </div>
          <div className="absolute inset-x-[72px] top-[25%]">
            <Statement />
          </div>
          <div className="absolute inset-x-[72px] bottom-[72px]">
            <StatementFoot />
          </div>
        </div>

        {/* 2 · the flood: full width, starts as the "0" pill */}
        <div data-flood className="lp-dark invisible absolute inset-0" />

        {/* 3 · problem and fix, on black */}
        <div className="lp-dark pointer-events-none absolute inset-0 !bg-transparent">
          <div className="lp-container relative h-full">
            <span data-head className="invisible absolute left-1/2 top-0 h-full w-px bg-[var(--lp-line)]" />

            <div data-head className="invisible absolute left-[50%] top-[112px] flex flex-col gap-4 pl-12">
              <Label>02 / 02 · Problem &amp; fix</Label>
              <Title />
            </div>

            {/* the numbered arc (Wove) */}
            <div data-wheel className="invisible absolute top-[58%]" style={{ left: ARC_X - R }}>
              <svg className="absolute overflow-visible" style={{ left: -R, top: -R, width: R * 2, height: R * 2 }} aria-hidden>
                <circle cx={R} cy={R} r={R} fill="none" stroke="var(--lp-line-strong)" strokeWidth={1} />
              </svg>
              <span className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--lp-ink)]" style={{ left: R, top: 0 }} />
              <div data-arc className="absolute left-0 top-0">
                {PAIRS.map((p, i) => (
                  <div key={p.name} className="absolute left-0 top-0" style={{ transform: `rotate(${i * STEP}deg)` }}>
                    <span className="absolute size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--lp-ink-3)]" style={{ left: R, top: 0 }} />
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
            <div data-names className="invisible absolute h-[44px] w-[200px] -translate-y-1/2" style={{ left: ARC_X + 120, top: "58%" }}>
              {PAIRS.map((p) => (
                <div key={p.name} data-name className="absolute inset-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">Problem</p>
                  <p className={`text-[16px] font-medium leading-tight text-[var(--lp-ink)] ${mode === "flip" ? "[perspective:400px]" : ""}`}>
                    <Words text={p.name} mask={mode !== "flip" && mode !== "blur"} />
                  </p>
                </div>
              ))}
            </div>

            {/* the two circles: one layer per pair, stacked */}
            <div className="absolute left-[50%] top-[38%] pl-12 [--s:min(23vw,40vh,330px)]">
              {/* progress ring around the problem circle: fills one fifth per pair */}
              <svg data-head className="invisible absolute -rotate-90 overflow-visible" style={{ left: 32, top: -16, width: "calc(var(--s) + 32px)", height: "calc(var(--s) + 32px)" }} viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="49" fill="none" stroke="var(--lp-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <circle data-ring cx="50" cy="50" r="49" fill="none" stroke="var(--lp-ink-sub)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset="1" strokeLinecap="round" />
              </svg>
              <div data-prob-circle className={`invisible relative size-(--s) overflow-hidden rounded-full ${PROB}`}>
                {PAIRS.map((p) => (
                  <div key={p.name} data-prob className={`absolute inset-0 rounded-full ${mode === "iris" ? "bg-[var(--lp-paper)]" : ""}`}>
                    <div className={`absolute left-[19%] top-[27%] w-[60%] ${mode === "flip" ? "[perspective:600px]" : ""}`}>
                      <h3 className="mb-2 text-[clamp(17px,1.5vw,21px)] font-medium tracking-[-0.01em]">
                        <Words text={p.name} mask={mode !== "flip" && mode !== "blur"} />
                      </h3>
                      <p className={`text-[clamp(13px,1vw,14px)] leading-[1.45] ${PROB_SUB}`}>
                        <Words text={p.problem} mask={mode !== "flip" && mode !== "blur"} />
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div
                data-fix-circle
                className={`invisible absolute size-(--s) overflow-hidden rounded-full ${FIX}`}
                style={{ left: 48, top: 0, backgroundImage: SHADE }}
              >
                {PAIRS.map((p) => (
                  <div key={p.name} data-fix className={`absolute inset-0 rounded-full ${mode === "iris" ? "bg-[var(--lp-btn)]" : ""}`} style={mode === "iris" ? { backgroundImage: SHADE } : undefined}>
                    <p
                      className={`absolute left-[22%] top-[calc(27%+36px)] w-[62%] text-[clamp(13px,1vw,14px)] leading-[1.45] ${FIX_SUB} ${mode === "flip" ? "[perspective:600px]" : ""}`}
                    >
                      <Words text={p.fix} mask={mode !== "flip" && mode !== "blur"} />
                    </p>
                  </div>
                ))}
                <h3 className="absolute left-[22%] top-[27%] text-[clamp(17px,1.5vw,21px)] font-medium tracking-[-0.01em]">Fix</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion; also what screen readers read on desktop */}
      <div className="md:sr-only md:motion-reduce:not-sr-only">
        <div data-flow className="lp-container flex flex-col gap-12 py-24 md:py-32">
          <Statement />
          <StatementFoot />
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
                  <div className={`rounded-[32px] p-6 pb-16 md:p-8 ${PROB}`}>
                    <p className={`mb-4 text-[11px] font-medium tabular-nums tracking-[0.08em] ${PROB_SUB}`}>
                      {pad(i + 1)} / {pad(N)}
                    </p>
                    <h3 className="mb-2 text-lg font-medium tracking-[-0.01em]">{p.name}</h3>
                    <p className={`text-[15px] leading-[1.45] ${PROB_SUB}`}>{p.problem}</p>
                  </div>
                  <div className={`relative -mt-12 ml-6 rounded-[32px] p-6 md:mt-8 md:-ml-12 md:p-8 ${FIX}`}>
                    <h4 className="mb-2 text-lg font-medium tracking-[-0.01em]">Fix</h4>
                    <p className={`text-[15px] leading-[1.45] ${FIX_SUB}`}>{p.fix}</p>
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
