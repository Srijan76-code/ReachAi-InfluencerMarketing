"use client";

// Direction 3 · Statement + wheel. References: tyshahello.win (statement with pills that grows into the next
// scene), the owner's circles reference, Wove's numbered arc, and the owner's video (a list that rolls with
// one item active).
// One pinned scene on desktop, all scrubbed:
//   1. Statement: words go from grey to ink, pill numbers count up.
//   2. The dark "0" pill grows into the black problem circle while the rest of the statement lifts away.
//   3. Problem → fix: the fix circle slides in once and stays; after that only the words roll to the next
//      pair, and the numbered arc on the left turns to the current problem.
// Phones and reduced motion: no pin; the statement, then the pairs as stacked cards.
import { useRef } from "react";
import { Eye, Heart } from "lucide-react";
import { gsap, useGSAP, MEDIA } from "@/lib/gsap";
import { N, PAIRS, STATEMENT, STATEMENT_CAPTION, STATEMENT_TEXT, pad, type Token } from "./content";
import { Label, Title } from "./parts";

const PROB = "bg-[var(--lp-ink)] text-[var(--lp-bg)] dark:bg-[var(--lp-paper)] dark:text-[var(--lp-ink)]";
const PROB_SUB = "text-[#a3a29f] dark:text-[var(--lp-ink-sub)]";
const FIX = "bg-[var(--lp-paper)] text-[var(--lp-ink)] dark:bg-[var(--lp-btn)] dark:text-[var(--lp-btn-ink)]";
const FIX_SUB = "text-[var(--lp-ink-sub)] dark:text-[#3d3c38]";
const SHADE = "radial-gradient(circle at 0% 42%, rgba(10,10,10,.55) 0%, rgba(60,60,60,.2) 22%, transparent 42%)";

const R = 340;      // arc radius, px
const STEP = 22;    // degrees between numbers on the arc
const ARC_X = 220;  // where the arc's rightmost point sits, px from the stage's left edge

function Pill({ t }: { t: Extract<Token, object> }) {
  const zero = t.pill === "zero";
  return (
    <span
      data-token
      data-pill={t.pill}
      className={`mx-[0.12em] inline-flex h-[0.86em] -translate-y-[0.06em] items-center gap-[0.18em] rounded-full px-[0.34em] align-middle text-[0.42em] font-medium tracking-[-0.01em] ${
        zero ? `${PROB} min-w-[1.6em] justify-center !text-[0.62em] !h-[0.9em] !px-[0.4em]` : "bg-[var(--lp-paper)] text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)]"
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
        const box = root.current!.querySelector<HTMLElement>("[data-box]")!;
        const zero = box.querySelector<HTMLElement>('[data-pill="zero"]')!;
        const slot = box.querySelector<HTMLElement>("[data-slot]")!;
        const tokens = gsap.utils.toArray<HTMLElement>("[data-scene] [data-token]");
        const probs = gsap.utils.toArray<HTMLElement>("[data-prob]");
        const fixes = gsap.utils.toArray<HTMLElement>("[data-fix]");
        const names = gsap.utils.toArray<HTMLElement>("[data-name]");
        const nums = gsap.utils.toArray<HTMLElement>("[data-num]");

        // clip-path for the morph layer, matching an element's box (measured again on every refresh)
        const clipTo = (el: HTMLElement, round: number | null) => () => {
          const b = box.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          const rad = round ?? r.height / 2;
          return `inset(${r.top - b.top}px ${b.right - r.right}px ${b.bottom - r.bottom}px ${r.left - b.left}px round ${rad}px)`;
        };

        gsap.set([...probs.slice(1), ...fixes.slice(1), ...names.slice(1)], { yPercent: 110 });
        gsap.set(nums.slice(1), { opacity: 0.22, scale: 0.55 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-scene]",
            pin: true,
            scrub: 0.6,
            end: () => `+=${(N + 2) * 85}%`,
            invalidateOnRefresh: true,
            snap: { snapTo: "labelsDirectional", duration: { min: 0.2, max: 0.6 }, ease: "power1.inOut" },
          },
        });

        // 1 · statement: words light up, pill numbers count up
        tl.fromTo(tokens, { opacity: 0.15 }, { opacity: 1, stagger: 0.08, duration: 0.3 }, 0);
        box.querySelectorAll<HTMLElement>("[data-count]").forEach((el, i) => {
          const v = el.dataset.count!;
          const o = { n: 0 };
          tl.to(o, { n: parse(v), duration: 0.5, onUpdate: () => (el.textContent = fmt(o.n, v)) }, 0.2 + i * 0.3);
        });
        tl.addLabel("statement", 1.1);

        // 2 · the "0" pill grows into the problem circle; everything else lifts away
        tl.set(zero, { opacity: 0 }, 1.2)
          .set("[data-morph]", { autoAlpha: 1 }, 1.2)
          .fromTo("[data-morph]", { clipPath: clipTo(zero, null) }, { clipPath: clipTo(slot, null), duration: 0.8, ease: "power2.inOut" }, 1.2)
          .to(tokens.filter((t) => t !== zero), { opacity: 0, y: -24, stagger: 0.01, duration: 0.3 }, 1.2)
          .to("[data-foot]", { opacity: 0, y: 24, duration: 0.3 }, 1.2);

        // 3 · problem and fix scene arrives
        tl.fromTo("[data-head], [data-wheel], [data-names]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.4 }, 1.8)
          .fromTo(probs[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.0)
          .fromTo("[data-fix-circle]", { xPercent: 60, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 1.9)
          .addLabel("pair0", 2.6);

        for (let i = 1; i < N; i++) {
          const at = 2.6 + (i - 1) + 0.2;
          // only the words move: the old pair rolls up, the new one rolls in
          tl.to([probs[i - 1], fixes[i - 1], names[i - 1]], { yPercent: -110, duration: 0.4 }, at)
            .to([probs[i], fixes[i], names[i]], { yPercent: 0, duration: 0.4 }, at + 0.1)
            // the arc turns one step; the current number grows
            .to("[data-arc]", { rotation: -i * STEP, duration: 0.6, ease: "power2.inOut" }, at)
            .to(nums[i - 1], { opacity: 0.22, scale: 0.55, duration: 0.5 }, at)
            .to(nums[i], { opacity: 1, scale: 1, duration: 0.5 }, at + 0.1)
            .addLabel(`pair${i}`, at + 0.8);
        }
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="ps-title">
      {/* Desktop, motion allowed: one pinned scene */}
      <div data-scene aria-hidden className="relative hidden h-screen overflow-hidden md:block md:motion-reduce:hidden">
        <div data-box className="lp-container relative h-full">
          {/* thin centre line, as in the reference */}
          <span className="pointer-events-none absolute left-1/2 top-0 h-[22%] w-px bg-[var(--lp-line)]" />
          <span className="pointer-events-none absolute bottom-0 left-1/2 top-[66%] w-px bg-[var(--lp-line)]" />

          {/* 1 · statement */}
          <div data-foot className="absolute inset-x-[72px] top-[112px]">
            <Label>01 / 02 · Statement</Label>
          </div>
          <div className="absolute inset-x-[72px] top-[25%]">
            <Statement />
          </div>
          <div data-foot className="absolute inset-x-[72px] bottom-[72px] bg-[var(--lp-bg)]">
            <StatementFoot />
          </div>

          {/* the morph layer: starts exactly on the "0" pill, ends as the problem circle */}
          <div data-morph className={`invisible absolute inset-0 ${PROB}`} />

          {/* 3 · problem and fix */}
          <div data-head className="invisible absolute left-[50%] top-[112px] flex flex-col gap-4 pl-12">
            <Label>02 / 02 · Problem &amp; fix</Label>
            <Title />
          </div>

          {/* the numbered arc (Wove) */}
          <div data-wheel className="invisible absolute top-[58%]" style={{ left: ARC_X - R }}>
            <svg className="pointer-events-none absolute overflow-visible" style={{ left: -R, top: -R, width: R * 2, height: R * 2 }} aria-hidden>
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
          {/* name of the current problem, beside the big number */}
          <div data-names className="invisible absolute h-[44px] w-[200px] -translate-y-1/2 overflow-hidden" style={{ left: ARC_X + 120, top: "58%" }}>
            {PAIRS.map((p) => (
              <div key={p.name} data-name className="absolute inset-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">Problem</p>
                <p className="text-[16px] font-medium leading-tight text-[var(--lp-ink)]">{p.name}</p>
              </div>
            ))}
          </div>

          {/* the circles: the problem circle is the morph layer; this slot gives its size and place */}
          <div className="absolute left-[50%] top-[38%] pl-12 [--s:min(23vw,40vh,330px)]">
            <div data-slot className="relative size-(--s) rounded-full">
              <div className={`absolute left-[19%] top-[27%] h-[52%] w-[64%] overflow-hidden ${PROB_SUB}`}>
                {PAIRS.map((p, i) => (
                  <div key={p.name} data-prob className={`absolute inset-0 ${i === 0 ? "invisible" : ""}`}>
                    <h3 className="mb-2 text-[clamp(17px,1.5vw,21px)] font-medium tracking-[-0.01em] text-[var(--lp-bg)] dark:text-[var(--lp-ink)]">{p.name}</h3>
                    <p className="text-[clamp(13px,1vw,14px)] leading-[1.45]">{p.problem}</p>
                  </div>
                ))}
              </div>
            </div>
            <div
              data-fix-circle
              className={`invisible absolute size-(--s) rounded-full ${FIX}`}
              style={{ left: "calc(var(--s) * 0.76 + 48px)", top: "calc(var(--s) * 0.32)", backgroundImage: SHADE }}
            >
              <div className="absolute left-[22%] top-[27%] h-[52%] w-[62%] overflow-hidden">
                {PAIRS.map((p) => (
                  <div key={p.name} data-fix className="absolute inset-0">
                    <h3 className="mb-2 text-[clamp(17px,1.5vw,21px)] font-medium tracking-[-0.01em]">Fix</h3>
                    <p className={`text-[clamp(13px,1vw,14px)] leading-[1.45] ${FIX_SUB}`}>{p.fix}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion; also what screen readers read on desktop */}
      <div data-flow className="lp-container flex flex-col gap-12 py-24 md:sr-only md:motion-reduce:not-sr-only md:motion-reduce:py-32">
        <Statement />
        <StatementFoot />
        <div className="mt-12 flex flex-col gap-4">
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
    </section>
  );
}
