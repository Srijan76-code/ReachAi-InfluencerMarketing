// Shared by the three problem → fix stages (lens, coin, dots).
// Each stage shows one problem at a time in large type, then its fix: two beats per pair.
import type { gsap } from "@/lib/gsap";
import { N, pad, type Pair } from "../content";

export type Timing = {
  fixAt: (i: number) => number;   // the fix of pair i is revealed from here
  nextAt: (i: number) => number;  // pair i hands over to pair i + 1 from here
};

export type StageBuild = (o: { tl: gsap.core.Timeline; root: HTMLElement; t: Timing }) => (() => void) | void;

export function ProblemFace({ p, i, dark = true }: { p: Pair; i: number; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <p className={`text-[11px] font-medium uppercase tracking-[0.08em] ${dark ? "text-[var(--lp-ink-sub)]" : "text-[#3d3c38]"}`}>
        Problem {pad(i + 1)} / {pad(N)}
      </p>
      <h3 className="text-[clamp(24px,2.3vw,32px)] font-medium leading-[1.1] tracking-[-0.03em]">{p.name}</h3>
      <p className={`text-[clamp(14px,1.15vw,17px)] leading-[1.45] ${dark ? "text-[var(--lp-ink-sub)]" : "text-[#3d3c38]"}`}>{p.problem}</p>
    </div>
  );
}

export function FixFace({ p, dark = false }: { p: Pair; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <p className={`text-[11px] font-medium uppercase tracking-[0.08em] ${dark ? "text-[var(--lp-ink-sub)]" : "text-[#3d3c38]"}`}>The fix</p>
      <p className="text-[clamp(19px,1.75vw,24px)] font-medium leading-[1.28] tracking-[-0.015em]">{p.fix}</p>
    </div>
  );
}
