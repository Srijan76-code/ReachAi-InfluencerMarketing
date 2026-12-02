"use client";

// Stage 2 · Coin: two sides of the same coin. A real 3D coin with a visible edge shows the problem on its front;
// scrolling flips it to the fix on its back, then on to the next problem. It tilts and lifts mid-flip and its
// shadow follows. Faces swap their words only while they face away, so the swap is never seen.
import { gsap } from "@/lib/gsap";
import { N, PAIRS } from "../content";
import { FixFace, ProblemFace, type StageBuild } from "./shared";

const THICK = 7; // half the coin's thickness, px
const EDGE = Array.from({ length: THICK * 2 - 1 }, (_, k) => k - (THICK - 1));

export function CoinView() {
  return (
    <div className="relative size-(--s)" style={{ perspective: 1400 }}>
      {/* shadow on the "floor" under the coin */}
      <div
        data-coin-shadow
        className="pointer-events-none absolute left-[10%] top-[100%] h-[10%] w-[80%] rounded-[50%]"
        style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.75), transparent)", filter: "blur(6px)" }}
      />
      <div data-coin className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {/* the edge: thin discs stacked through the coin's thickness */}
        {EDGE.map((z) => (
          <div key={z} className="absolute inset-0 rounded-full bg-[#2a2926]" style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <div
          className="absolute inset-0 rounded-full bg-[var(--lp-paper)] text-[var(--lp-ink)] ring-1 ring-[var(--lp-line-strong)]"
          style={{ transform: `translateZ(${THICK}px)`, backfaceVisibility: "hidden" }}
        >
          {PAIRS.map((p, i) => (
            <div key={p.name} data-cf className={`absolute left-[16%] top-[28%] w-[68%] ${i ? "invisible" : ""}`}>
              <ProblemFace p={p} i={i} />
            </div>
          ))}
        </div>
        <div
          className="absolute inset-0 rounded-full bg-[var(--lp-btn)] text-[var(--lp-btn-ink)]"
          style={{
            transform: `rotateY(180deg) translateZ(${THICK}px)`,
            backfaceVisibility: "hidden",
            backgroundImage: "radial-gradient(circle at 30% 25%, rgba(255,255,255,.35), transparent 50%)",
          }}
        >
          {PAIRS.map((p, i) => (
            <div key={p.name} data-cb className={`absolute left-[16%] top-[30%] w-[68%] ${i ? "invisible" : ""}`}>
              <FixFace p={p} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const buildCoin: StageBuild = ({ tl, root, t }) => {
  const coin = root.querySelector<HTMLElement>("[data-coin]")!;
  const shadow = root.querySelector<HTMLElement>("[data-coin-shadow]")!;
  const fronts = gsap.utils.toArray<HTMLElement>("[data-cf]", root);
  const backs = gsap.utils.toArray<HTMLElement>("[data-cb]", root);
  const ir = { immediateRender: false };
  gsap.set(coin, { rotationY: 0, rotationX: 0 });

  // one half-turn, with a lift and a small tilt in the middle of it
  const flip = (from: number, at: number) =>
    tl.fromTo(coin, { rotationY: from }, { rotationY: from + 180, duration: 0.85, ease: "power2.inOut", ...ir }, at)
      .fromTo(coin, { rotationX: 0, z: 0 }, { rotationX: -14, z: 60, duration: 0.42, ease: "power2.out", ...ir }, at)
      .fromTo(coin, { rotationX: -14, z: 60 }, { rotationX: 0, z: 0, duration: 0.43, ease: "power2.in", ...ir }, at + 0.42)
      .fromTo(shadow, { scaleX: 1, opacity: 1 }, { scaleX: 0.7, opacity: 0.5, duration: 0.42, ease: "power2.out", ...ir }, at)
      .fromTo(shadow, { scaleX: 0.7, opacity: 0.5 }, { scaleX: 1, opacity: 1, duration: 0.43, ease: "power2.in", ...ir }, at + 0.42);

  PAIRS.forEach((_, i) => {
    flip(360 * i, t.fixAt(i));   // problem → its fix
    if (i < N - 1) {
      // while the front faces away, it already takes the next problem
      tl.set(fronts[i], { autoAlpha: 0 }, t.fixAt(i) + 0.9).set(fronts[i + 1], { autoAlpha: 1 }, t.fixAt(i) + 0.9);
      flip(360 * i + 180, t.nextAt(i));   // fix → next problem
      // and the back takes the next fix once it faces away again
      tl.set(backs[i], { autoAlpha: 0 }, t.nextAt(i) + 0.9).set(backs[i + 1], { autoAlpha: 1 }, t.nextAt(i) + 0.9);
    }
  });
};
