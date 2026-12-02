"use client";

// Statement, then the dark problem and fix scene. References: tyshahello.win (a statement with pills that grows
// into the next scene), the owner's circles image, Wove's numbered arc and the owner's list video.
// Sections alternate light and dark (owner, Dec 2026): the statement is light, the problem and fix scene dark.
// One pinned scene on desktop, scrubbed with the scroll (no snapping):
//   1. Statement: words go from grey to ink, pill numbers count up.
//   2. The dark "0" pill grows until it fills the screen; the page is now dark.
//   3. Problem → fix on black, two beats per pair (the problem alone in large type, then its fix), with the
//      numbered arc turning continuously. The centrepiece is dots going from chaos to order, in one of three
//      variations (`STAGES`, compared on localhost, then keep one): rings, glass cards, vortex. Files in ./stage/.
// Phones and reduced motion: no pin; the light statement, then the pairs as cards in a dark band.
import { Fragment, useEffect, useRef, useState } from "react";
import { Eye, Heart } from "lucide-react";
import { gsap, useGSAP, MEDIA, ScrollTrigger } from "@/lib/gsap";
import { N, PAIRS, STATEMENT, STATEMENT_CAPTION, STATEMENT_TEXT, pad, type Token } from "./content";
import { Label, Title } from "./parts";
import type { StageBuild, Timing } from "./stage/shared";
import { CentredView, buildRings, buildVortex } from "./stage/Centred";
import { GlassView, buildGlass } from "./stage/Glass";

const R = 340;      // arc radius, px
const STEP = 22;    // degrees between numbers on the arc
const ARC_X = 220;  // where the arc's rightmost point sits, px from the stage's left edge

// The owner compares these on localhost and keeps one. Research notes: docs/LANDING_PAGE.md.
// All three are chaos → order (owner's pick over lens and coin): a cloud of dots around the problem pulls into order
// around the fix. They differ in what order looks like.
export const STAGES = [
  { id: "rings", name: "Rings", View: CentredView, build: buildRings },
  { id: "glass", name: "Glass cards", View: GlassView, build: buildGlass },
  { id: "vortex", name: "Vortex", View: CentredView, build: buildVortex },
] as const satisfies readonly { id: string; name: string; View: () => React.ReactElement; build: StageBuild }[];
type Mode = (typeof STAGES)[number]["id"];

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

// localhost only: a small switcher to compare the stages (`?stage=rings|glass|vortex` works anywhere)
function useMode(): [Mode, (m: Mode) => void, boolean] {
  const [mode, setMode] = useState<Mode>("rings");
  const [local, setLocal] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("stage");
    if (STAGES.some((m) => m.id === q)) setMode(q as Mode);
    setLocal(["localhost", "127.0.0.1"].includes(window.location.hostname));
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    const url = new URL(window.location.href);
    url.searchParams.set("stage", m);
    url.searchParams.delete("circles");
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
          aria-label="Problem and fix stage"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--lp-line-strong)] bg-[var(--lp-paper)] p-1 text-[13px] font-medium shadow-[var(--lp-shadow)]"
        >
          <span className="px-3 text-[var(--lp-ink-sub)]">Stage</span>
          {STAGES.map((m) => (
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
  const stage = STAGES.find((s) => s.id === mode) ?? STAGES[0];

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
        const nums = gsap.utils.toArray<HTMLElement>("[data-num]");
        const names = gsap.utils.toArray<HTMLElement>("[data-name]");
        const beats = gsap.utils.toArray<HTMLElement>("[data-beat]");   // "Problem" / "Fix" beside the number
        const ir = { immediateRender: false };

        // the flood layer starts exactly on the "0" pill (measured again on every refresh)
        const fromPill = () => {
          const b = scene.getBoundingClientRect();
          const r = zero.getBoundingClientRect();
          return `inset(${r.top - b.top}px ${b.right - r.right}px ${b.bottom - r.bottom}px ${r.left - b.left}px round ${r.height / 2}px)`;
        };

        const T_FLOOD = 1.5;               // the statement holds a while before the pill floods
        const T_SCENE = T_FLOOD + 0.8;
        const T_PAIR = T_SCENE + 0.9;      // first problem settled
        // two beats per pair: the problem holds, then the fix is revealed and holds, then the next pair
        const t: Timing = { fixAt: (i) => T_PAIR + i * 2 + 0.5, nextAt: (i) => T_PAIR + i * 2 + 1.55 };
        const T_END = t.fixAt(N - 1) + 0.9 + 0.9;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene,
            pin: true,
            scrub: 1,                      // follows the scroll with about a second of smoothing; no snapping
            end: () => `+=${T_END * 55}%`, // about half a screen of scrolling per beat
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
          .fromTo("[data-stage]", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "power3.out" }, T_SCENE + 0.1);

        // the arc turns all the way through, like a dial following the scroll: number i is centred while its fix shows
        const rot = (time: number) => -STEP * ((time - (T_PAIR + 0.9)) / 2);
        tl.fromTo("[data-arc]", { rotation: 0 }, { rotation: rot(T_END), duration: T_END - (T_PAIR + 0.9), ...ir }, T_PAIR + 0.9);
        gsap.set(nums.slice(1), { opacity: 0.22, scale: 0.55 });
        gsap.set(beats.filter((_, k) => k % 2 === 1), { autoAlpha: 0, yPercent: 100 });

        const swapUp = (from: Element, to: Element, at: number) =>
          tl.fromTo(from, { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: -100, duration: 0.3, ease: "power2.in", ...ir }, at)
            .fromTo(to, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.35, ease: "power3.out", ...ir }, at + 0.12);

        PAIRS.forEach((_, i) => {
          swapUp(beats[i * 2], beats[i * 2 + 1], t.fixAt(i));                 // Problem → Fix
          if (i < N - 1) {
            const n = t.nextAt(i);
            swapUp(beats[i * 2 + 1], beats[(i + 1) * 2], n);                  // Fix → Problem
            swapUp(names[i], names[i + 1], n);
            tl.fromTo(nums[i], { opacity: 1, scale: 1 }, { opacity: 0.22, scale: 0.55, duration: 0.5, ...ir }, n)
              .fromTo(nums[i + 1], { opacity: 0.22, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.5, ...ir }, n + 0.1);
          }
        });
        gsap.set(names.slice(1), { autoAlpha: 0, yPercent: 100 });
        gsap.set(beats.slice(2).filter((_, k) => k % 2 === 0), { autoAlpha: 0, yPercent: 100 });

        // the centrepiece
        const done = stage.build({ tl, root: scene.querySelector<HTMLElement>("[data-stage]")!, t });
        tl.to({}, { duration: 0.01 }, T_END);   // keep the last fix up until the end
        return () => { if (typeof done === "function") done(); };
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
            {/* beside the current number: "Problem" or "Fix", and the problem's name */}
            <div data-names className="invisible absolute w-[200px] -translate-y-1/2" style={{ left: ARC_X + 120, top: "58%" }}>
              <div className="relative h-[16px] overflow-hidden">
                {PAIRS.map((p) => (
                  <Fragment key={p.name}>
                    <p data-beat className="absolute inset-0 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">Problem</p>
                    <p data-beat className="absolute inset-0 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink)]">The fix</p>
                  </Fragment>
                ))}
              </div>
              <div className="relative h-[24px] overflow-hidden">
                {PAIRS.map((p) => (
                  <p key={p.name} data-name className="absolute inset-0 text-[16px] font-medium leading-[24px] text-[var(--lp-ink)]">{p.name}</p>
                ))}
              </div>
            </div>

            {/* the centrepiece: one of three stages */}
            <div className="absolute left-[50%] top-[max(30%,280px)] pl-12 [--s:min(34vw,calc(100vh-340px),470px)]">
              <div data-stage className="invisible">
                <stage.View />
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
                  <div className="rounded-[32px] bg-[var(--lp-paper)] p-6 pb-16 text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)] md:p-8">
                    <p className="mb-4 text-[11px] font-medium tabular-nums tracking-[0.08em] text-[var(--lp-ink-sub)]">
                      {pad(i + 1)} / {pad(N)}
                    </p>
                    <h3 className="mb-2 text-lg font-medium tracking-[-0.01em]">{p.name}</h3>
                    <p className="text-[15px] leading-[1.45] text-[var(--lp-ink-sub)]">{p.problem}</p>
                  </div>
                  <div className="relative -mt-12 ml-6 rounded-[32px] bg-[var(--lp-btn)] p-6 text-[var(--lp-btn-ink)] md:mt-8 md:-ml-12 md:p-8">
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
