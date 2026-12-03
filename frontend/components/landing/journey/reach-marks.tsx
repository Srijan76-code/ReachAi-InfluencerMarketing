import type { ReactElement } from "react";

// The four channel marks of the Reach out card: simple one-colour marks drawn on one 24 grid, so they share one
// optical size (about 20 wide inside the box) and one line weight (2). They take the colour of their tile.

export type ReachChannel = "email" | "instagram" | "x" | "linkedin";

export const REACH_CHANNELS: ReadonlyArray<{ key: ReachChannel; label: string }> = [
  { key: "email", label: "Email" },
  { key: "instagram", label: "Instagram" },
  { key: "x", label: "X" },
  { key: "linkedin", label: "LinkedIn" },
];

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** the Gmail "M": two upright bars joined by the folded flap */
const Email = () => <path {...STROKE} strokeLinecap="butt" d="M3.9 20V7.6a2 2 0 0 1 3.2-1.6L12 9.8 16.9 6a2 2 0 0 1 3.2 1.6V20" />;

/** the camera: rounded square, lens, flash dot */
const Instagram = () => (
  <>
    <rect {...STROKE} x="4" y="4" width="16" height="16" rx="4.6" />
    <circle {...STROKE} cx="12" cy="12" r="3.7" />
    <circle cx="16.6" cy="7.4" r="1.15" fill="currentColor" />
  </>
);

/** the X: one heavy stroke, one hairline crossing it */
const X = () => (
  <>
    <path d="M3.8 3.6h4.1l12.3 16.8h-4.1z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
    <path d="M19.5 3.6 4.5 20.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </>
);

/** the "in": two stems, a dot and a shoulder */
const LinkedIn = () => (
  <>
    <circle cx="5.2" cy="5" r="1.9" fill="currentColor" />
    <path {...STROKE} strokeLinecap="butt" d="M5.2 9.6V20M10.4 20V9.6M10.4 14.2c0-2.6 1.7-4.6 4.2-4.6 2.5 0 3.9 1.6 3.9 4.3V20" />
  </>
);

const MARKS: Record<ReachChannel, () => ReactElement> = { email: Email, instagram: Instagram, x: X, linkedin: LinkedIn };

export function ReachMark({ channel, size = 26 }: { channel: ReachChannel; size?: number }) {
  const Mark = MARKS[channel];
  return (
    <svg className="jn-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Mark />
    </svg>
  );
}
