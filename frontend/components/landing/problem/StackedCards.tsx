"use client";

// Direction 2 · Stacked cards. The section slides over the hero like a sheet.
// 1. The hero is held in place (pinned without spacing) and eases back while the dark sheet slides over it.
// 2. Five full-width cards stack (CSS sticky). As each card lands, its fix half opens like a door, and the card
//    under it shrinks back a little.
// Phones: cards still stack (it's plain sticky), no door. Reduced motion: no pin, no tweens; cards still stack.
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MEDIA } from "@/lib/gsap";
import { PAIRS, pad } from "./content";
import { Label, Proof, Title } from "./parts";

const TOP = 96;   // where the first card sticks, px
const STEP = 16;  // each next card sticks a little lower, so the edges of earlier cards peek out

export function StackedCards() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motionOk, () => {
        const wrap = document.querySelector<HTMLElement>("[data-hero]");
        const hero = document.querySelector<HTMLElement>(".lp-hero");
        if (wrap && hero) {
          ScrollTrigger.create({ trigger: wrap, start: "top top", end: "bottom top", pin: true, pinSpacing: false });
          gsap.to(hero, {
            scale: 0.94,
            opacity: 0.45,
            ease: "none",
            scrollTrigger: { trigger: wrap, start: "top top", end: "bottom top", scrub: true },
          });
        }
      });

      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        cards.forEach((card, i) => {
          // the door: the fix half opens from its left edge as the card arrives
          gsap.fromTo(
            card.querySelector("[data-door]"),
            { clipPath: "inset(0 0 0 100% round 24px)" },
            {
              clipPath: "inset(0 0 0 0% round 24px)",
              ease: "none",
              scrollTrigger: { trigger: card, start: "top 70%", end: `top ${TOP + i * STEP + 40}px`, scrub: true },
            },
          );
          // the card underneath steps back as the next one covers it
          const next = cards[i + 1];
          if (next) {
            // scale the card and darken it with a veil on top (never fade the card itself: it would turn
            // see-through and show the card under it)
            const st = { trigger: next, start: "top bottom", end: `top ${TOP + (i + 1) * STEP}px`, scrub: true };
            gsap.to(card.querySelector("[data-card-inner]"), { scale: 0.95, ease: "none", scrollTrigger: st });
            gsap.fromTo(card.querySelector("[data-veil]"), { opacity: 0 }, { opacity: 0.5, ease: "none", scrollTrigger: { ...st } });
          }
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="ps-title"
      className="relative z-10 -mt-8 rounded-t-[32px] bg-[var(--lp-ink)] pb-32 pt-32 dark:bg-[var(--lp-paper)] dark:ring-1 dark:ring-[var(--lp-line-strong)]"
    >
      <div className="lp-container">
        <div className="mb-16 grid gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-7 [&_h2]:text-[var(--lp-bg)] dark:[&_h2]:text-[var(--lp-ink)] [&>p]:text-[var(--lp-ink-3)] dark:[&>p]:text-[var(--lp-ink-sub)]">
            <Label />
            <Title id="ps-title" />
          </div>
          <p className="self-end text-[18px] leading-[1.5] text-[var(--lp-ink-3)] dark:text-[var(--lp-ink-sub)] md:col-span-5">
            Most influencer posts never bring a single signup. These are the five reasons, and what ReachAI does about each one.
          </p>
        </div>

        <ol className="flex flex-col gap-[12vh]">
          {PAIRS.map((p, i) => (
            <li key={p.name} data-card className="sticky" style={{ top: TOP + i * STEP }}>
              <div
                data-card-inner
                className="relative grid min-h-[min(68vh,560px)] origin-top overflow-hidden rounded-[32px] bg-[var(--lp-bg)] p-6 md:grid-cols-2 md:gap-4 md:p-4"
              >
                <div data-veil aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[32px] bg-[var(--lp-ink)] opacity-0 dark:bg-black" />
                {/* problem half */}
                <div className="relative flex flex-col justify-between gap-8 p-2 md:p-8">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -top-4 right-0 select-none text-[clamp(120px,13vw,200px)] font-medium leading-none tracking-[-0.06em] text-[var(--lp-line)]"
                  >
                    {pad(i + 1)}
                  </span>
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">
                    Problem {pad(i + 1)} / {pad(PAIRS.length)}
                  </p>
                  <div className="relative">
                    <h3 className="mb-4 text-[clamp(28px,3vw,40px)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--lp-ink)]">{p.name}</h3>
                    <p className="max-w-[44ch] text-[17px] leading-[1.45] text-[var(--lp-ink-sub)]">{p.problem}</p>
                  </div>
                </div>

                {/* fix half: the door */}
                <div data-door className="mt-6 flex flex-col justify-between gap-8 rounded-[24px] bg-[var(--lp-paper)] p-6 shadow-[var(--lp-shadow)] md:mt-0 md:p-8">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">Fix</p>
                  <p className="text-[clamp(20px,1.9vw,26px)] font-medium leading-[1.3] tracking-[-0.01em] text-[var(--lp-ink)]">{p.fix}</p>
                  <Proof pair={p} className="max-w-[320px] bg-[var(--lp-bg)] shadow-none" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
