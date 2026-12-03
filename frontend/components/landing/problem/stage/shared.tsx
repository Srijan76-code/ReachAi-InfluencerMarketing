// Timing shared by the problem → fix scene and its centrepiece.
// Each pair has two beats: the problem alone (held), then its fix (held).
import type { gsap } from "@/lib/gsap";

export type Timing = {
  fixAt: (i: number) => number;   // the fix of pair i is revealed from here
  nextAt: (i: number) => number;  // pair i hands over to pair i + 1 from here
};

export type StageBuild = (o: { tl: gsap.core.Timeline; root: HTMLElement; t: Timing }) => (() => void) | void;
