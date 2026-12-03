"use client";

// Statement, then the dark problem and fix scene. References: tyshahello.win (a statement with pills that grows
// into the next scene), the owner's circles image, Wove's numbered arc and the owner's list video.
// Sections alternate light and dark (owner, Dec 2026): the statement is light, the problem and fix scene dark.
// One pinned scene on desktop, scrubbed with the scroll (no snapping):
//   1. Statement: words go from grey to ink, pill numbers count up.
//   2. The dark "0" pill grows until it fills the screen; the page is now dark (with the soft top-corner glows).
//   3. Problem → fix on black, two held beats per pair. Grid: title top left; the numbered arc down the left, faded
//      before it reaches the title; the dot field on the right third line, vertically centred, in its own square;
//      "Problem" / "The fix" and the count top right. The field (./stage/Ring.tsx): a restless band of dots around
//      the problem tightens into one clean ring around the fix.
// Phones and reduced motion: no pin; the light statement, then the pairs as cards in a dark band.
import { Fragment, useEffect, useRef } from "react";
import { Eye, Heart } from "lucide-react";
import { gsap, useGSAP, MEDIA, ScrollTrigger } from "@/lib/gsap";
import { N, PAIRS, STATEMENT, STATEMENT_CAPTION, STATEMENT_TEXT, pad, type Token } from "./content";
import { Label, Title } from "./parts";
import type { Timing } from "./stage/shared";
import { RingView, buildRing } from "./stage/Ring";

const R = 340;      // arc radius, px
const STEP = 22;    // degrees between numbers on the arc
const ARC_X = 220;  // where the arc's rightmost point sits, px from the container's left edge

// How long things hold, in timeline units (about 0.38 of a screen of scrolling each)
const HOLD_PROBLEM = 1.1;
const CHANGE_TO_FIX = 1.0;
const HOLD_FIX = 1.1;
const CHANGE_TO_NEXT = 0.9;
const PER_PAIR = HOLD_PROBLEM + CHANGE_TO_FIX + HOLD_FIX + CHANGE_TO_NEXT;
const SCROLL_PER_UNIT = 38; // % of the screen height

// The arc shows the current number and one neighbour each side: it fades in below the title (which ends at 260px)
// and fades out symmetrically below the centre.
const ARC_MASK = "linear-gradient(to bottom, transparent 268px, #000 330px, #000 calc(50% + 150px), transparent calc(50% + 230px))";

// The dark atmosphere from docs/DESIGN_PRINCIPLES.md §4: two soft glows along the top edge.
const TOP_GLOW = [
  "radial-gradient(ellipse 12% 19% at 9% 0%, rgba(255,255,255,0.094) 0%, rgba(255,255,255,0.05) 45%, rgba(255,255,255,0) 100%)",
  "radial-gradient(ellipse 13% 17% at 82% 0%, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.045) 45%, rgba(255,255,255,0) 100%)",
  "radial-gradient(ellipse 9% 27% at 94% 0%, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.035) 50%, rgba(255,255,255,0) 100%)",
].join(",");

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

export function StatementWheel() {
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
        const nums = gsap.utils.toArray<HTMLElement>("[data-num]");
        const names = gsap.utils.toArray<HTMLElement>("[data-name]");
        const counts = gsap.utils.toArray<HTMLElement>("[data-count-n]");  // "01" … "05" top right
        const beats = gsap.utils.toArray<HTMLElement>("[data-beat]");      // "Problem", "The fix", per pair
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
        const t: Timing = {
          fixAt: (i) => T_PAIR + i * PER_PAIR + HOLD_PROBLEM,
          nextAt: (i) => T_PAIR + i * PER_PAIR + HOLD_PROBLEM + CHANGE_TO_FIX + HOLD_FIX,
        };
        const T_END = t.fixAt(N - 1) + CHANGE_TO_FIX + HOLD_FIX + 0.4;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene,
            pin: true,
            scrub: 1,                      // follows the scroll with about a second of smoothing; no snapping
            end: () => `+=${T_END * SCROLL_PER_UNIT}%`,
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
          .fromTo("[data-stage]", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "power3.out" }, T_SCENE + 0.1);

        // small labels change by rolling up out of a mask
        const roll = (from: Element, to: Element, at: number) =>
          tl.fromTo(from, { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: -100, duration: 0.3, ease: "power2.in", ...ir }, at)
            .fromTo(to, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.35, ease: "power3.out", ...ir }, at + 0.12);
        gsap.set([...beats.slice(1), ...names.slice(1), ...counts.slice(1)], { autoAlpha: 0, yPercent: 100 });
        gsap.set(nums.slice(1), { opacity: 0.22, scale: 0.55 });

        PAIRS.forEach((_, i) => {
          roll(beats[i * 2], beats[i * 2 + 1], t.fixAt(i));               // Problem → The fix
          if (i < N - 1) {
            const n = t.nextAt(i);
            roll(beats[i * 2 + 1], beats[(i + 1) * 2], n);               // The fix → Problem
            roll(names[i], names[i + 1], n);
            roll(counts[i], counts[i + 1], n);
            // the arc turns to the next number as the dots scatter
            tl.fromTo("[data-arc]", { rotation: -i * STEP }, { rotation: -(i + 1) * STEP, duration: CHANGE_TO_NEXT, ease: "power2.inOut", ...ir }, n)
              .fromTo(nums[i], { opacity: 1, scale: 1 }, { opacity: 0.22, scale: 0.55, duration: 0.6, ...ir }, n)
              .fromTo(nums[i + 1], { opacity: 0.22, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.6, ...ir }, n + 0.2);
          }
        });

        // the centrepiece
        const done = buildRing({ tl, root: scene.querySelector<HTMLElement>("[data-stage]")!, t });
        tl.to({}, { duration: 0.01 }, T_END);   // keep the last fix up until the end
        return () => { if (typeof done === "function") done(); };
      });

      return () => mm.revert();
    },
    { scope: root },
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

        {/* 2 · the flood: full width, starts as the "0" pill; carries the dark atmosphere */}
        <div data-flood className="lp-dark invisible absolute inset-0">
          <div className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: TOP_GLOW }} />
        </div>

        {/* 3 · problem and fix, on black */}
        <div className="lp-dark pointer-events-none absolute inset-0 !bg-transparent">
          <div className="lp-container relative h-full">
            {/* top left: label and title */}
            <div data-head className="invisible absolute left-[72px] top-[112px] flex flex-col gap-4">
              <Label>02 / 02 · Problem &amp; fix</Label>
              <Title />
            </div>

            {/* top right: which beat, and how far through */}
            <div data-head className="invisible absolute right-[72px] top-[112px] flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.08em]">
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

            {/* the numbered arc (Wove), vertically centred; faded out before it can reach the title */}
            {/* one neighbour shows faintly above and below the current number; the rest fades out (never cut in half) */}
            <div className="absolute inset-0" style={{ maskImage: ARC_MASK, WebkitMaskImage: ARC_MASK }}>
              <div data-wheel className="invisible absolute" style={{ left: ARC_X - R, top: "50%" }}>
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
            </div>
            {/* beside the current number: the problem's name */}
            <div data-names className="invisible absolute h-[24px] w-[200px] -translate-y-1/2 overflow-hidden" style={{ left: ARC_X + 120, top: "50%" }}>
              {PAIRS.map((p) => (
                <p key={p.name} data-name className="absolute inset-0 text-[16px] font-medium leading-[24px] text-[var(--lp-ink)]">{p.name}</p>
              ))}
            </div>

            {/* the field: centred on the right third line of the content area, vertically centred */}
            <div
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 [--d:min(60vh,540px)]"
              style={{ left: "calc(72px + (100% - 144px) * 2 / 3)" }}
            >
              <div data-stage className="invisible">
                <RingView />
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
