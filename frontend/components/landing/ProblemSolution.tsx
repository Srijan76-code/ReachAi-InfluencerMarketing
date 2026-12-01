"use client";

import { useRef } from "react";
import { gsap, useGSAP, MEDIA } from "@/lib/gsap";

// Landing page: five problems, each met by what ReachAI does about it.
// Desktop: the section pins while the fix circle slides over the problem circle, one pair per screen of
// scrolling. Phones and reduced motion: the pairs stack, nothing pins. Guide: docs/ANIMATION_GUIDE.md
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

// The soft shadow where the fix circle overlaps the problem circle.
const OVERLAP_SHADE =
  "radial-gradient(circle at 0% 42%, rgba(10,10,10,.6) 0%, rgba(60,60,60,.22) 22%, transparent 42%)";

function Eyebrow() {
  return (
    <p className="flex items-center gap-2.5 text-[13px] text-zinc-900 dark:text-zinc-100">
      <span aria-hidden className="text-[9px] text-orange-600">◀</span>
      Problem &amp; solution
      <span aria-hidden className="text-[9px] text-orange-600">▶</span>
    </p>
  );
}

function Heading() {
  return (
    <h2 className="text-[clamp(30px,3.2vw,48px)] font-light leading-[1.12] tracking-[-0.03em] text-zinc-950 dark:text-zinc-50">
      Real <b className="font-semibold">problems</b>, met with
      <br />
      practical <b className="font-semibold">fixes</b>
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
              gsap.to(fill.current, { scaleX: k / N, duration: 0.3, ease: "power3.out" });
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

      // Stacked version: each pair rises in once as it scrolls into view.
      mm.add(`${MEDIA.motionOk} and ${MEDIA.mobile}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-stack-pair]").forEach((el) => {
          gsap.from(el.children, {
            y: 24,
            autoAlpha: 0,
            duration: 0.8,
            ease: "power3.out",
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
    <section ref={root} aria-labelledby="problem-solution" className="bg-[#f4f2ee] dark:bg-[#08090a]">
      <span id="problem-solution" className="sr-only">
        Problem and solution
      </span>

      {/* Desktop, motion allowed: pinned stage */}
      <div
        data-stage
        className="relative hidden h-screen overflow-hidden md:block md:motion-reduce:hidden [--s:min(34vw,50vh,520px)] [--top:calc(100%-var(--s)*1.32-5vh)]"
      >
        <div className="absolute left-[7%] top-[17%]">
          <Eyebrow />
        </div>

        <div className="absolute left-[52%] top-[15%]">
          <div className="mb-6 flex items-center gap-3.5 text-[15px] tabular-nums text-zinc-900 dark:text-zinc-100">
            <span ref={count}>01</span>
            <span className="relative h-px w-44 bg-zinc-300 dark:bg-zinc-800">
              <span
                ref={fill}
                className="absolute inset-0 origin-left bg-orange-600"
                style={{ transform: `scaleX(${1 / N})` }}
              />
            </span>
            <span className="text-zinc-400">{pad(N)}</span>
          </div>
          <Heading />
        </div>

        <div
          aria-hidden
          className="absolute left-[14%] top-(--top) size-(--s) rounded-full bg-[#060607] text-white dark:bg-[#141415] dark:ring-1 dark:ring-white/10"
        >
          {PAIRS.map((p, i) => (
            <div key={p.name} data-prob className={`absolute left-[22%] top-[34%] w-[58%] ${i ? "opacity-0" : ""}`}>
              <h3 className="mb-3.5 text-[clamp(18px,1.7vw,24px)] font-medium">{p.name}</h3>
              <p className="text-[clamp(13px,1.05vw,15px)] leading-normal text-zinc-400">{p.problem}</p>
            </div>
          ))}
        </div>

        <div
          aria-hidden
          data-fix-circle
          className="absolute left-[calc(14%+var(--s)*0.76)] top-[calc(var(--top)+var(--s)*0.32)] size-(--s) rounded-full text-zinc-950 shadow-[0_0_0_1px_rgba(0,0,0,0.03)]"
          style={{ background: `${OVERLAP_SHADE}, #f8f7f4` }}
        >
          {PAIRS.map((p, i) => (
            <div key={p.name} data-fix className={`absolute left-[24%] top-[34%] w-[56%] ${i ? "opacity-0" : ""}`}>
              <h3 className="mb-3.5 text-[clamp(18px,1.7vw,24px)] font-medium">Fix</h3>
              <p className="text-[clamp(13px,1.05vw,15px)] leading-normal text-zinc-500">{p.fix}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Phones, and anyone who prefers reduced motion: stacked pairs, read by screen readers */}
      <div className="px-4 py-20 md:sr-only md:motion-reduce:not-sr-only md:motion-reduce:px-[7%] md:motion-reduce:py-32">
        <div className="mb-12 flex flex-col gap-5">
          <Eyebrow />
          <Heading />
        </div>
        <ol className="flex flex-col gap-10 md:gap-16">
          {PAIRS.map((p, i) => (
            <li key={p.name} data-stack-pair className="relative md:grid md:grid-cols-2 md:gap-0">
              <div className="rounded-[2rem] bg-[#060607] p-7 pb-16 text-white dark:bg-[#141415] dark:ring-1 dark:ring-white/10 md:pb-7">
                <p className="mb-4 text-[11px] tabular-nums text-zinc-500">
                  {pad(i + 1)} / {pad(N)}
                </p>
                <h3 className="mb-2.5 text-lg font-medium">{p.name}</h3>
                <p className="text-sm leading-relaxed text-zinc-400">{p.problem}</p>
              </div>
              <div
                className="relative -mt-10 ml-6 rounded-[2rem] p-7 text-zinc-950 md:mt-8 md:-ml-10"
                style={{ background: `${OVERLAP_SHADE.replace("0% 42%", "0% 0%")}, #f8f7f4` }}
              >
                <h4 className="mb-2.5 text-lg font-medium">Fix</h4>
                <p className="text-sm leading-relaxed text-zinc-600">{p.fix}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
