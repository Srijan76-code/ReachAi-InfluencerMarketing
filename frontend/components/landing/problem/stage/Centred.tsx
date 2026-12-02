"use client";

// Chaos → order with the words in the middle of the field: "Rings" and "Vortex".
// The problem sits in the drifting cloud; scrolling pulls the dots into order around the fix; the next problem
// scatters them again. A soft dark glow behind the words keeps them readable over the dots.
import { gsap } from "@/lib/gsap";
import { N, PAIRS } from "../content";
import { band, createField, rings, type FieldOpts } from "./field";
import { FixFace, ProblemFace, type StageBuild } from "./shared";

export function CentredView() {
  return (
    <div data-dots className="relative size-(--s)">
      <canvas data-dots-canvas className="pointer-events-none absolute -inset-[25%] h-[150%] w-[150%]" />
      {/* a soft dark pool behind the words */}
      <div className="pointer-events-none absolute inset-[12%] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.78), rgba(0,0,0,.45) 60%, transparent)" }} />
      {PAIRS.map((p, i) => (
        <div key={p.name} data-dp className="absolute left-[17%] top-[29%] w-[66%] text-[var(--lp-ink)]">
          <ProblemFace p={p} i={i} />
        </div>
      ))}
      {PAIRS.map((p) => (
        <div key={p.name} data-df className="absolute left-[17%] top-[31%] w-[66%] text-[var(--lp-ink)]">
          <FixFace p={p} dark />
        </div>
      ))}
    </div>
  );
}

const centred = (opts: FieldOpts): StageBuild => ({ tl, root, t }) => {
  const box = root.querySelector<HTMLElement>("[data-dots]")!;
  const field = createField(root.querySelector<HTMLCanvasElement>("[data-dots-canvas]")!, box, opts);
  const probs = gsap.utils.toArray<HTMLElement>("[data-dp]", root);
  const fixes = gsap.utils.toArray<HTMLElement>("[data-df]", root);
  const ir = { immediateRender: false };
  const HIDE = { autoAlpha: 0, filter: "blur(10px)", y: 10 };
  const SHOW = { autoAlpha: 1, filter: "blur(0px)", y: 0 };
  const GONE = { autoAlpha: 0, filter: "blur(10px)", y: -10 };

  // the timeline owns these from the start (set in code, never by a CSS class)
  gsap.set([...probs.slice(1), ...fixes], HIDE);
  gsap.set(probs[0], SHOW);

  PAIRS.forEach((_, i) => {
    const at = t.fixAt(i);
    tl.fromTo(field.state, { m: 0, k: i }, { m: 1, k: i, duration: 1, ease: "none", ...ir }, at)
      .fromTo(probs[i], SHOW, { ...GONE, duration: 0.35, ease: "power2.in", ...ir }, at)
      .fromTo(fixes[i], HIDE, { ...SHOW, duration: 0.45, ease: "power3.out", ...ir }, at + 0.55);
    if (i < N - 1) {
      const n = t.nextAt(i);
      tl.fromTo(field.state, { m: 1, k: i }, { m: 0, k: i + 1, duration: 0.9, ease: "none", ...ir }, n)
        .fromTo(fixes[i], SHOW, { ...GONE, duration: 0.35, ease: "power2.in", ...ir }, n)
        .fromTo(probs[i + 1], HIDE, { ...SHOW, duration: 0.45, ease: "power3.out", ...ir }, n + 0.45);
    }
  });
  return field.destroy;
};

/** Rings: the cloud pulls into three slowly turning rings around the fix. */
export const buildRings = centred({
  count: 680, order: rings([0.5, 0.468, 0.436]), spin: 0.06, swirl: 0.05, size: [0.8, 1.9], alpha: [0.3, 0.92],
});

/** Vortex: dots leave soft trails; the chaos is a swirl and order is a clean circular current round the fix. */
export const buildVortex = centred({
  count: 760, order: band(0.4, 0.52), spin: 0.45, swirl: 0.22, trails: 0.14, size: [0.6, 1.35], alpha: [0.35, 0.95],
});
