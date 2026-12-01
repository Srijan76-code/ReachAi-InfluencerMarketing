"use client";

// Direction 3 · Eclipse, fixed. Keeps the two circles, with calmer motion.
// 1. Bridge: a sentence lights up word by word (pinned) while the hero fades out.
// 2. Stage (pinned): the circles meet once and stay together. After that only the words inside roll up to the
//    next line, and the overlap grows a little with each fix. Faint rings behind echo the hero's ring. The five
//    problems are listed on the right (current one in ink) and can be clicked.
// Phones and reduced motion: no pin; pairs stack as cards.
import { useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger, useGSAP, MEDIA } from "@/lib/gsap";
import { BRIDGE, N, PAIRS, pad } from "./content";
import { Label, Title } from "./parts";

const PROB = "bg-[var(--lp-ink)] text-[var(--lp-bg)] dark:bg-[var(--lp-paper)] dark:text-[var(--lp-ink)] dark:ring-1 dark:ring-[var(--lp-line-strong)]";
const PROB_SUB = "text-[#a3a29f] dark:text-[var(--lp-ink-sub)]";
const FIX = "bg-[var(--lp-paper)] text-[var(--lp-ink)] dark:bg-[var(--lp-btn)] dark:text-[var(--lp-btn-ink)]";
const FIX_SUB = "text-[var(--lp-ink-sub)] dark:text-[#3d3c38]";
const SHADE = "radial-gradient(circle at 0% 42%, rgba(10,10,10,.55) 0%, rgba(60,60,60,.2) 22%, transparent 42%)";

export function EclipseFixed() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        const hero = document.querySelector<HTMLElement>(".lp-hero");
        if (hero) {
          gsap.to(hero, { opacity: 0, scale: 0.97, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        }
        // words light up one by one (pinned on desktop; on phones they light up as the page scrolls past)
        const desktop = window.matchMedia(MEDIA.desktop).matches;
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: desktop
              ? { trigger: "[data-bridge]", start: "top top", end: "+=120%", pin: true, scrub: true }
              : { trigger: "[data-bridge]", start: "top 75%", end: "bottom 45%", scrub: true },
          },
        );
      });

      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
        const probs = gsap.utils.toArray<HTMLElement>("[data-prob]");
        const fixes = gsap.utils.toArray<HTMLElement>("[data-fix]");
        const items = gsap.utils.toArray<HTMLElement>("[data-item]");
        const mark = (k: number) => items.forEach((el, j) => (el.dataset.on = String(j === k)));
        let shown = 0;
        mark(0);

        gsap.set([...probs.slice(1), ...fixes.slice(1)], { yPercent: 110 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-stage]",
            pin: true,
            scrub: 0.6,
            end: () => `+=${N * 80}%`,
            snap: { snapTo: "labelsDirectional", duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" },
            onUpdate: (self) => {
              const k = Math.min(N - 1, Math.floor(self.progress * N));
              if (k !== shown) mark((shown = k));
            },
          },
        });
        // the circles meet once
        tl.fromTo("[data-fix-circle]", { xPercent: 60, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.6 }, 0).addLabel("p0", 0.8);
        tl.fromTo("[data-rings]", { scale: 0.92 }, { scale: 1.04, duration: N }, 0);
        for (let i = 1; i < N; i++) {
          // only the words move: the old line rolls up and out, the new one rolls in from below
          tl.to([probs[i - 1], fixes[i - 1]], { yPercent: -110, duration: 0.4 }, i)
            .to([probs[i], fixes[i]], { yPercent: 0, duration: 0.4 }, i + 0.1)
            .to("[data-fix-circle]", { xPercent: -i * 3, duration: 0.5 }, i)  // the eclipse closes a little
            .addLabel(`p${i}`, i + 0.6);
        }
        stage.current = tl.scrollTrigger ?? null;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const st = stage.current;
    if (!st) return;
    const y = st.start + ((i + 0.6) / N) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section ref={root} aria-labelledby="ps-title">
      {/* 1 · bridge */}
      <div data-bridge className="lp-container grid h-screen place-items-center" aria-hidden>
        <p className="max-w-[22ch] text-center text-[clamp(32px,4.2vw,56px)] font-medium leading-[1.12] tracking-[-0.03em] text-[var(--lp-ink)]">
          {BRIDGE.split(" ").map((w, i) => (
            <span key={i} data-word className="inline-block whitespace-pre">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>

      {/* 2 · stage (desktop, motion allowed) */}
      <div data-stage aria-hidden className="relative hidden h-screen overflow-hidden md:block md:motion-reduce:hidden">
        <div className="lp-container relative h-full [--s:min(30vw,46vh,420px)] [--top:calc(50%-var(--s)*0.66+16px)]">
          <div className="absolute left-[58%] top-[112px] flex flex-col gap-4">
            <Label />
            <Title />
          </div>

          <svg data-rings className="pointer-events-none absolute left-[calc(6%+var(--s)*0.88)] top-[calc(var(--top)+var(--s)*0.66)] h-[calc(var(--s)*3)] w-[calc(var(--s)*3)] -translate-x-1/2 -translate-y-1/2 overflow-visible" viewBox="0 0 100 100" aria-hidden>
            {[18, 28, 38, 48].map((r) => (
              <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="var(--lp-line-strong)" strokeWidth="0.12" />
            ))}
          </svg>

          <div className={`absolute left-[6%] top-(--top) size-(--s) rounded-full ${PROB}`}>
            <div className="absolute left-[20%] top-[30%] h-[44%] w-[62%] overflow-hidden">
              {PAIRS.map((p) => (
                <div key={p.name} data-prob className="absolute inset-0">
                  <h3 className="mb-3 text-[clamp(18px,1.6vw,22px)] font-medium tracking-[-0.01em]">{p.name}</h3>
                  <p className={`text-[clamp(13px,1.05vw,15px)] leading-[1.45] ${PROB_SUB}`}>{p.problem}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            data-fix-circle
            className={`absolute left-[calc(6%+var(--s)*0.76)] top-[calc(var(--top)+var(--s)*0.32)] size-(--s) rounded-full ${FIX}`}
            style={{ backgroundImage: SHADE }}
          >
            <div className="absolute left-[24%] top-[30%] h-[44%] w-[58%] overflow-hidden">
              {PAIRS.map((p) => (
                <div key={p.name} data-fix className="absolute inset-0">
                  <h3 className="mb-3 text-[clamp(18px,1.6vw,22px)] font-medium tracking-[-0.01em]">Fix</h3>
                  <p className={`text-[clamp(13px,1.05vw,15px)] leading-[1.45] ${FIX_SUB}`}>{p.fix}</p>
                </div>
              ))}
            </div>
          </div>

          <ol className="absolute left-[58%] top-[340px] flex flex-col gap-1">
            {PAIRS.map((p, i) => (
              <li key={p.name}>
                <button
                  type="button"
                  data-item
                  onClick={() => jump(i)}
                  className="-ml-3 flex w-full items-baseline gap-4 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[clamp(18px,1.7vw,24px)] font-medium tracking-[-0.02em] text-[var(--lp-ink-3)] transition-colors duration-300 hover:text-[var(--lp-ink-sub)] data-[on=true]:text-[var(--lp-ink)]"
                >
                  <span className="text-[12px] tabular-nums tracking-[0.01em]">{pad(i + 1)}</span>
                  {p.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Phones and reduced motion; also what screen readers read on desktop */}
      <div className="lp-container py-24 md:sr-only md:motion-reduce:not-sr-only md:motion-reduce:py-32">
        <div className="mb-12 flex flex-col gap-4">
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
