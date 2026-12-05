// The four small line icons in the dial's centre, one per step. Flat, 1.5 stroke, no fill: a plug, four squares, a chat with a prompt
// mark, and a tick in a circle. They share one grid (24) and one stroke so they swap without changing weight.
import type { StepKey } from "./content";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function StepIcon({ k }: { k: StepKey }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...P}>
      {k === "connect" && (
        <>
          <path d="M9 3v4M15 3v4" />
          <path d="M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0z" />
          <path d="M12 16v5" />
        </>
      )}
      {k === "any" && (
        <>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
        </>
      )}
      {k === "ask" && (
        <>
          <path d="M4 5.5h16v11H11.5L8 20v-3.5H4z" />
          <path d="m8.5 9 2.5 2-2.5 2M13 13h3" />
        </>
      )}
      {k === "approve" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8.3 12.4 2.5 2.5 4.9-5.3" />
        </>
      )}
    </svg>
  );
}

/** the little tick that draws itself at the end of a finished row (pathLength 1, so a dash offset of 1 is hidden) */
export const Tick = () => (
  <svg className="tk" viewBox="0 0 14 14" aria-hidden>
    <path data-tk pathLength={1} d="m2.5 7.4 3 3 6-6.4" style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
  </svg>
);
