"use client";

import { useRef } from "react";
import { gsap, useGSAP, MEDIA } from "@/lib/gsap";

// Landing page: five problems, each met by what ReachAI does about it.
// Desktop: the section pins while the fix circle slides over the problem circle, one pair per screen of
// scrolling. Phones and reduced motion: the pairs stack, nothing pins.
// Lives inside `.lp` (app/page.tsx), so it uses the landing tokens (--lp-*) and `.lp-container`.
// Rules: docs/DESIGN_PRINCIPLES.md. Motion recipes: docs/ANIMATION_GUIDE.md.
const PAIRS = [
  {
    name: "Wrong audience",
    problem: "Big follower counts, wrong people. Their followers aren't your buyers, so the post gets views and no signups.",
    fix: "We read what each creator posts and who watches them, then rank by fit with your product, not follower count.",
  },
  {
    name: "Overpaying",
    problem: "The same post can cost $50 or $500. With nothing to compare against, you guess, and usually guess high.",
    fix: "A fair price for every creator, worked out from their real views. The AI negotiates toward it and never goes above your limit.",
  },
  {
    name: "Wrong platforms",
    problem: "B2B buyers are on LinkedIn and X. Most influencer tools don't search either.",
    fix: "One search across YouTube, X, Instagram and LinkedIn, at the same time.",
  },
  {
    name: "Ignored emails",
    problem: "Creators delete mass AI pitches as spam. Most outreach is never even read.",
    fix: "A few personal emails from your own Gmail, about their real posts. Nothing sends until you say so.",
  },
  {
    name: "No idea what worked",
    problem: "The post goes up and you can't tell if it brought a single signup.",
    fix: "Views, clicks and signups per post, tracked every day, so you know who to book again.",
  },
];

const N = PAIRS.length;
const pad = (n: number) => String(n).padStart(2, "0");

// Problem side: ink on paper in light, a raised #141414 surface in dark.
const PROB = "bg-[var(--lp-ink)] text-[var(--lp-bg)] dark:bg-[var(--lp-paper)] dark:text-[var(--lp-ink)] dark:ring-1 dark:ring-[var(--lp-line-strong)]";
const PROB_SUB = "text-[#a3a29f] dark:text-[var(--lp-ink-sub)]";
// Fix side: the lightest surface in light, the soft off-white button colour in dark.
const FIX = "bg-[var(--lp-paper)] text-[var(--lp-ink)] dark:bg-[var(--lp-btn)] dark:text-[var(--lp-btn-ink)]";
const FIX_SUB = "text-[var(--lp-ink-sub)] dark:text-[#3d3c38]";
// The soft shadow where the fix circle overlaps the problem circle.
const OVERLAP_SHADE =
  "radial-gradient(circle at 0% 42%, rgba(10,10,10,.55) 0%, rgba(60,60,60,.2) 22%, transparent 42%)";

function Label() {
  return (
    <p className="text-[11px] font-medium uppercase leading-[1.3] tracking-[0.08em] text-[var(--lp-ink-sub)]">
      Problem &amp; solution
    </p>
  );
}

function Heading() {
  return (
    <h2
      id="problem-solution"
      className="text-[clamp(34px,4.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--lp-ink)]"
    >
      Real problems,
      <br />
      practical fixes
    </h2>
  );
}

export function ProblemSolution() {
  const root = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
        const probs = gsap.utils.toArray<HTMLElement>("[data-prob]");
        const fixes = gsap.utils.toArray<HTMLElement>("[data-fix]");
        let shown = 1;

        gsap.set("[data-fix-circle]", { xPercent: 70, autoAlpha: 0 });
        gsap.set([...probs.slice(1), ...fixes.slice(1)], { autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-stage]",
            pin: true,
            scrub: 0.6,
            end: () => `+=${N * 90}%`,
            snap: { snapTo: "labelsDirectional", duration: { min: 0.2, max: 0.6 }, ease: "power1.inOut" },
            onUpdate: (self) => {
              const k = Math.min(N, Math.floor(self.progress * N) + 1);
              if (k === shown) return;
              shown = k;
              if (count.current) count.current.textContent = pad(k);
              gsap.to(fill.current, { scaleX: k / N, duration: 0.3, ease: "power4.out" });
            },
          },
        });

        for (let i = 0; i < N; i++) {
          // The circles meet.
          tl.to("[data-fix-circle]", { xPercent: 0, autoAlpha: 1, duration: 0.6 }, i).addLabel(`pair${i}`);
          if (i === N - 1) break;
          // They pull apart and the next pair's words come in.
          tl.to("[data-fix-circle]", { xPercent: 70, autoAlpha: 0, duration: 0.3 }, i + 0.7)
            .to(probs[i], { autoAlpha: 0, y: -12, duration: 0.15 }, i + 0.7)
            .fromTo(probs[i + 1], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.15 }, i + 0.85)
            .set(fixes[i], { autoAlpha: 0 }, i + 1)
            .set(fixes[i + 1], { autoAlpha: 1 }, i + 1);
        }
      });

      // Stacked version: each pair rises in once as it scrolls into view (ease-out-quint, as in the hero).
      mm.add(`${MEDIA.motionOk} and ${MEDIA.mobile}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-stack-pair]").forEach((el) => {
          gsap.from(el.children, {
            y: 24,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power4.out",
            stagger: 0.12,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="problem-solution">
      {/* Desktop, motion allowed: pinned stage */}
      <div data-stage aria-hidden className="relative hidden h-screen overflow-hidden md:block md:motion-reduce:hidden">
        <div className="lp-container relative h-full [--s:min(34vw,50vh,460px)] [--top:calc(100%-var(--s)*1.32-5vh)]">
          <div className="absolute left-[72px] top-[128px] flex flex-col gap-4">
            <Label />
            <div className="flex items-center gap-3 text-[14px] font-medium tabular-nums tracking-[0.01em] text-[var(--lp-ink)]">
              <span ref={count}>01</span>
              <span className="relative h-px w-32 bg-[var(--lp-line-strong)]">
                <span
                  ref={fill}
                  className="absolute inset-0 origin-left bg-[var(--lp-ink)]"
                  style={{ transform: `scaleX(${1 / N})` }}
                />
              </span>
              <span className="text-[var(--lp-ink-sub)]">{pad(N)}</span>
            </div>
          </div>

          <div className="absolute left-1/2 top-[128px] pr-[72px]">
            <p className="text-[clamp(34px,4.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--lp-ink)]">
              Real problems,
              <br />
              practical fixes
            </p>
          </div>

          <div className={`absolute left-[12%] top-(--top) size-(--s) rounded-full ${PROB}`}>
            {PAIRS.map((p, i) => (
              <div key={p.name} data-prob className={`absolute left-[22%] top-[34%] w-[58%] ${i ? "opacity-0" : ""}`}>
                <h3 className="mb-3 text-[clamp(18px,1.7vw,24px)] font-medium tracking-[-0.01em]">{p.name}</h3>
                <p className={`text-[clamp(14px,1.1vw,16px)] leading-[1.45] ${PROB_SUB}`}>{p.problem}</p>
              </div>
            ))}
          </div>

          <div
            data-fix-circle
            className={`absolute left-[calc(12%+var(--s)*0.76)] top-[calc(var(--top)+var(--s)*0.32)] size-(--s) rounded-full ${FIX}`}
            style={{ backgroundImage: OVERLAP_SHADE }}
          >
            {PAIRS.map((p, i) => (
              <div key={p.name} data-fix className={`absolute left-[24%] top-[34%] w-[56%] ${i ? "opacity-0" : ""}`}>
                <h3 className="mb-3 text-[clamp(18px,1.7vw,24px)] font-medium tracking-[-0.01em]">Fix</h3>
                <p className={`text-[clamp(14px,1.1vw,16px)] leading-[1.45] ${FIX_SUB}`}>{p.fix}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Phones, and anyone who prefers reduced motion. Also what screen readers read on desktop. */}
      <div className="lp-container py-24 md:sr-only md:motion-reduce:not-sr-only md:motion-reduce:py-32">
        <div className="mb-12 flex flex-col gap-4">
          <Label />
          <Heading />
        </div>
        <ol className="flex flex-col gap-12 md:gap-16">
          {PAIRS.map((p, i) => (
            <li key={p.name} data-stack-pair className="relative md:grid md:grid-cols-2">
              <div className={`rounded-[32px] p-6 pb-16 md:p-8 ${PROB}`}>
                <p className={`mb-4 text-[11px] font-medium tabular-nums tracking-[0.08em] ${PROB_SUB}`}>
                  {pad(i + 1)} / {pad(N)}
                </p>
                <h3 className="mb-2 text-lg font-medium tracking-[-0.01em]">{p.name}</h3>
                <p className={`text-[15px] leading-[1.45] ${PROB_SUB}`}>{p.problem}</p>
              </div>
              <div
                className={`relative -mt-12 ml-6 rounded-[32px] p-6 md:mt-8 md:-ml-12 md:p-8 ${FIX}`}
                style={{ backgroundImage: OVERLAP_SHADE.replace("0% 42%", "0% 0%") }}
              >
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
