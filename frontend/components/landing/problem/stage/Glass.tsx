"use client";

// Chaos → order with the owner's original cards (their reference image): a solid dark problem circle and a light
// solution circle overlapping it, with the soft shading where they meet. The dots swarm around the problem, then
// gather into the place where the fix belongs, and a frosted glass circle forms over them. The dots keep turning
// softly behind the glass, which is what makes it read as glass.
import { gsap } from "@/lib/gsap";
import { N, PAIRS, pad } from "../content";
import { createField, sunflower } from "./field";
import type { StageBuild } from "./shared";

const C = 0.64;                       // circle size, as a share of the stage
const FIX_AT = { x: 0.36, y: 0.3 };   // fix circle's top-left, as a share of the stage (overlaps like the reference)

const GLASS: React.CSSProperties = {
  background: [
    "radial-gradient(circle at 0% 32%, rgba(20,20,20,.55) 0%, rgba(60,60,60,.18) 24%, transparent 44%)",   // shading at the overlap
    "radial-gradient(circle at 30% 20%, rgba(255,255,255,.55), transparent 42%)",                         // light on the glass
    "linear-gradient(150deg, rgba(244,242,236,.84), rgba(204,201,192,.7))",
  ].join(","),
  backdropFilter: "blur(14px) saturate(1.25)",
  WebkitBackdropFilter: "blur(14px) saturate(1.25)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.7), inset 0 0 0 1px rgba(255,255,255,.28), 0 40px 80px -30px rgba(0,0,0,.8)",
};

export function GlassView() {
  return (
    <div data-dots className="relative size-(--s)">
      <canvas data-dots-canvas className="pointer-events-none absolute -inset-[25%] h-[150%] w-[150%]" />
      {/* the problem: a solid dark card */}
      <div className="absolute left-0 top-0 rounded-full bg-[var(--lp-paper)] text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)]" style={{ width: `${C * 100}%`, height: `${C * 100}%` }}>
        {PAIRS.map((p, i) => (
          <div key={p.name} data-gp className="absolute left-[18%] top-[30%] w-[64%]">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">Problem {pad(i + 1)} / {pad(N)}</p>
            <h3 className="mb-2 text-[clamp(18px,1.7vw,24px)] font-medium leading-[1.15] tracking-[-0.02em]">{p.name}</h3>
            <p className="text-[clamp(12.5px,1vw,14.5px)] leading-[1.45] text-[var(--lp-ink-sub)]">{p.problem}</p>
          </div>
        ))}
      </div>
      {/* the fix: a frosted glass card that forms over the gathered dots */}
      <div
        data-glass
        className="absolute rounded-full text-[#141413]"
        style={{ ...GLASS, left: `${FIX_AT.x * 100}%`, top: `${FIX_AT.y * 100}%`, width: `${C * 100}%`, height: `${C * 100}%` }}
      >
        {PAIRS.map((p) => (
          <div key={p.name} data-gf className="absolute left-[22%] top-[30%] w-[62%]">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#3d3c38]">The fix</p>
            <p className="text-[clamp(14px,1.2vw,17px)] font-medium leading-[1.35] tracking-[-0.01em]">{p.fix}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export const buildGlass: StageBuild = ({ tl, root, t }) => {
  const box = root.querySelector<HTMLElement>("[data-dots]")!;
  // the dots gather into the fix circle's place (its centre, in stage units from the stage's centre)
  const centre = { x: FIX_AT.x + C / 2 - 0.5, y: FIX_AT.y + C / 2 - 0.5 };
  const field = createField(root.querySelector<HTMLCanvasElement>("[data-dots-canvas]")!, box, {
    count: 560, order: sunflower(C / 2 - 0.03), orderAt: centre, cloudAt: { x: 0, y: 0.02 }, spread: 0.6,
    spin: 0.08, swirl: 0.06, size: [0.8, 1.7], alpha: [0.32, 0.85],
  });
  const glass = root.querySelector<HTMLElement>("[data-glass]")!;
  const probs = gsap.utils.toArray<HTMLElement>("[data-gp]", root);
  const fixes = gsap.utils.toArray<HTMLElement>("[data-gf]", root);
  const ir = { immediateRender: false };
  const HIDE = { autoAlpha: 0, filter: "blur(8px)", y: 8 };
  const SHOW = { autoAlpha: 1, filter: "blur(0px)", y: 0 };
  const GONE = { autoAlpha: 0, filter: "blur(8px)", y: -8 };

  gsap.set(glass, { autoAlpha: 0, scale: 0.9 });
  gsap.set([...probs.slice(1), ...fixes], HIDE);
  gsap.set(probs[0], SHOW);

  PAIRS.forEach((_, i) => {
    const at = t.fixAt(i);
    // the dots gather; the glass forms over them; its words settle in
    tl.fromTo(field.state, { m: 0, k: i }, { m: 1, k: i, duration: 1, ease: "none", ...ir }, at)
      .fromTo(glass, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power3.out", ...ir }, at + 0.5)
      .fromTo(fixes[i], HIDE, { ...SHOW, duration: 0.4, ease: "power3.out", ...ir }, at + 0.7);
    if (i < N - 1) {
      const n = t.nextAt(i);
      // the glass dissolves back into dots, which scatter; the next problem takes the dark card
      tl.fromTo(glass, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.94, duration: 0.35, ease: "power2.in", ...ir }, n)
        .fromTo(fixes[i], SHOW, { ...GONE, duration: 0.25, ...ir }, n)
        .fromTo(field.state, { m: 1, k: i }, { m: 0, k: i + 1, duration: 0.9, ease: "none", ...ir }, n + 0.1)
        .fromTo(probs[i], SHOW, { ...GONE, duration: 0.3, ease: "power2.in", ...ir }, n)
        .fromTo(probs[i + 1], HIDE, { ...SHOW, duration: 0.4, ease: "power3.out", ...ir }, n + 0.35);
    }
  });
  return field.destroy;
};
