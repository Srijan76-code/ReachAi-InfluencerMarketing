"use client";

// Stage 1 · Lens. One large disc shows the problem. A glass lens slides in from the left and grows; inside it the fix
// is already there, slightly magnified, until the lens fills the disc. Then the next problem rises in like a reel.
// The metaphor: ReachAI changes how you see the problem.
import { gsap } from "@/lib/gsap";
import { N, PAIRS } from "../content";
import { FixFace, ProblemFace, type StageBuild } from "./shared";

export function LensView() {
  return (
    <div data-stage-disc className="relative size-(--s) overflow-hidden rounded-full ring-1 ring-[var(--lp-line-strong)]">
      {PAIRS.map((p, i) => (
        <div key={p.name} data-lp className="absolute inset-0 rounded-full bg-[var(--lp-paper)] text-[var(--lp-ink)]">
          <div className="absolute left-[16%] top-[28%] w-[68%]">
            <ProblemFace p={p} i={i} />
          </div>
        </div>
      ))}
      {PAIRS.map((p) => (
        <div
          key={p.name}
          data-lf
          className="absolute inset-0 rounded-full bg-[var(--lp-btn)] text-[var(--lp-btn-ink)]"
          style={{ clipPath: "circle(0% at -30% 64%)" }}
        >
          <div data-lf-inner className="absolute left-[16%] top-[30%] w-[68%] origin-center">
            <FixFace p={p} />
          </div>
        </div>
      ))}
      {/* the glass rim of the lens: follows the clip circle */}
      <div
        data-lens
        className="pointer-events-none absolute rounded-full opacity-0"
        style={{
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,.55), inset 0 0 40px rgba(255,255,255,.35), 0 12px 40px rgba(0,0,0,.45)",
          background: "radial-gradient(circle at 30% 25%, rgba(255,255,255,.28), transparent 45%)",
        }}
      />
    </div>
  );
}

export const buildLens: StageBuild = ({ tl, root, t }) => {
  const disc = root.querySelector<HTMLElement>("[data-stage-disc]")!;
  const probs = gsap.utils.toArray<HTMLElement>("[data-lp]", root);
  const fixes = gsap.utils.toArray<HTMLElement>("[data-lf]", root);
  const inners = gsap.utils.toArray<HTMLElement>("[data-lf-inner]", root);
  const lens = root.querySelector<HTMLElement>("[data-lens]")!;
  const ir = { immediateRender: false };

  gsap.set(probs.slice(1), { yPercent: 100 });
  const START = { x: -0.3, y: 0.64, r: 0.16 };   // a small lens just off the left edge (fractions of the disc)
  const END = { x: 0.5, y: 0.5, r: 0.75 };       // grown to cover the whole disc

  PAIRS.forEach((_, i) => {
    const g = { ...START };
    const draw = () => {
      fixes[i].style.clipPath = `circle(${g.r * 100}% at ${g.x * 100}% ${g.y * 100}%)`;
      const s = disc.offsetWidth;
      gsap.set(lens, { left: (g.x - g.r) * s, top: (g.y - g.r) * s, width: g.r * 2 * s, height: g.r * 2 * s });
    };
    const at = t.fixAt(i);
    // the lens slides in and grows; the fix under it settles from slightly magnified
    tl.fromTo(g, { ...START }, { ...END, duration: 0.85, ease: "power2.inOut", onUpdate: draw, ...ir }, at)
      .fromTo(inners[i], { scale: 1.08 }, { scale: 1, duration: 0.85, ease: "power2.out", ...ir }, at)
      .fromTo(lens, { opacity: 0 }, { opacity: 1, duration: 0.12, ...ir }, at)
      .fromTo(lens, { opacity: 1 }, { opacity: 0, duration: 0.18, ...ir }, at + 0.67);
    if (i < N - 1) {
      // the next problem rises in like a reel; the fix rises away
      const n = t.nextAt(i);
      tl.fromTo(fixes[i], { yPercent: 0 }, { yPercent: -100, duration: 0.6, ease: "power3.inOut", ...ir }, n)
        .fromTo(probs[i + 1], { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: "power3.inOut", ...ir }, n);
    }
  });
};
