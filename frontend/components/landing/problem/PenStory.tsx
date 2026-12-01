"use client";

// Direction 1 · Pen story. Continues the hero's handwriting.
// 1. The hero fades back while the pen writes "You paid. It got views. Nobody signed up." (sticky, not pinned).
// 2. A ruled-paper ledger: each row writes the founder's complaint by hand, strikes it through, then the fix
//    rises in with an example from the app. A sticky index on the left ticks problems off as you pass them.
// Every scroll effect is scrubbed (tied to the scroll position) and off under reduced motion.
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MEDIA } from "@/lib/gsap";
import { PAIRS, PEN_BRIDGE, pad } from "./content";
import { Label, Proof, Title } from "./parts";

const RULE = "repeating-linear-gradient(to bottom, transparent 0 47px, var(--lp-line) 47px 48px)";
const STRIKE = "M0 58 C 18 50, 34 64, 52 55 S 82 50, 100 57";

export function PenStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motionOk, () => {
        // Hero eases back as the page moves on.
        const hero = document.querySelector<HTMLElement>(".lp-hero");
        if (hero) {
          gsap.to(hero, {
            opacity: 0.35,
            scale: 0.97,
            ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          });
        }

        // The bridge line writes itself as it scrolls through.
        gsap.utils.toArray<HTMLElement>("[data-bridge-line]").forEach((line, i) => {
          gsap.fromTo(
            line,
            { clipPath: "inset(-30% 100% -30% -4%)" },
            {
              clipPath: "inset(-30% -4% -30% -4%)",
              ease: "none",
              scrollTrigger: { trigger: "[data-bridge]", start: `top+=${i * 18}% 70%`, end: `top+=${i * 18 + 30}% 30%`, scrub: true },
            },
          );
        });

        // Each ledger row: write, strike, then the fix.
        const items = gsap.utils.toArray<HTMLElement>("[data-index-item]");
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row, i) => {
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: row, start: "top 78%", end: "top 30%", scrub: true },
          });
          tl.fromTo(row.querySelector("[data-note]"), { clipPath: "inset(-30% 100% -30% -4%)" }, { clipPath: "inset(-30% -4% -30% -4%)", duration: 0.45 })
            .fromTo(row.querySelector("[data-strike]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.25 })
            .fromTo(row.querySelectorAll("[data-fix]"), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.3 }, "-=0.05");

          ScrollTrigger.create({
            trigger: row,
            start: "top center",
            end: "bottom center",
            // The row in the middle of the screen is "on"; rows above it are ticked off.
            onToggle: (self) => {
              if (!self.isActive) return;
              items.forEach((el, j) => (el.dataset.state = j < i ? "done" : j === i ? "on" : ""));
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="ps-title" className="relative" style={{ backgroundImage: RULE }}>
      {/* 1 · bridge */}
      <div data-bridge className="relative h-[150vh]">
        <div className="sticky top-0 grid h-screen place-items-center">
          <p className="text-center text-[clamp(34px,4.6vw,64px)] leading-[1.25] text-[var(--lp-pen)]" style={{ fontFamily: "var(--font-hand), cursive" }}>
            {PEN_BRIDGE.map((l) => (
              <span key={l} data-bridge-line className="block">
                {l}
              </span>
            ))}
          </p>
        </div>
      </div>

      {/* 2 · ledger */}
      <div className="lp-container grid gap-12 pb-32 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4">
          <div className="flex flex-col gap-8 md:sticky md:top-24">
            <div className="flex flex-col gap-4">
              <Label />
              <Title id="ps-title" />
            </div>
            <ol className="hidden flex-col gap-3 md:flex" aria-hidden>
              {PAIRS.map((p, i) => (
                <li
                  key={p.name}
                  data-index-item
                  className="group flex items-center gap-3 text-[14px] font-medium tracking-[0.01em] text-[var(--lp-ink-3)] transition-colors duration-300 data-[state=done]:text-[var(--lp-ink-sub)] data-[state=on]:text-[var(--lp-ink)]"
                >
                  <span className="tabular-nums">{pad(i + 1)}</span>
                  <span className="group-data-[state=done]:line-through group-data-[state=done]:decoration-[var(--lp-pen)]">{p.name}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ol className="flex flex-col md:col-span-8 md:border-l md:border-[var(--lp-line-strong)] md:pl-12">
          {PAIRS.map((p, i) => (
            <li key={p.name} data-row className="flex min-h-[64vh] flex-col justify-center gap-6 py-16">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">
                {pad(i + 1)} · {p.name}
              </p>
              <p className="relative w-fit whitespace-nowrap text-[clamp(22px,3.2vw,44px)] leading-[1.2] text-[var(--lp-pen)]" style={{ fontFamily: "var(--font-hand), cursive" }}>
                <span data-note className="block">“{p.note}”</span>
                <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                  <path data-strike d={STRIKE} pathLength={1} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeDasharray: 1, strokeDashoffset: 0 }} />
                </svg>
              </p>
              <div className="grid gap-6 lg:grid-cols-[1fr_260px] lg:items-start">
                <div data-fix>
                  <p className="mb-2 text-[13px] text-[var(--lp-ink-sub)]">{p.problem}</p>
                  <p className="text-[clamp(20px,1.9vw,26px)] font-medium leading-[1.3] tracking-[-0.01em] text-[var(--lp-ink)]">{p.fix}</p>
                </div>
                <div data-fix>
                  <Proof pair={p} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
