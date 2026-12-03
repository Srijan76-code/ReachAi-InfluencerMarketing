// The markup of the journey: header, four beats (big numeral, copy and product card) and the closing line.
// Pure markup, no motion. Journey.tsx moves it (animated tree) or lays it out as a list (phones, reduced motion);
// each beat's scene (find.tsx, reach.tsx, agree.tsx, track.tsx) drives its card from a local progress `m`.
// Contract: every animated piece has data-r="<name>" (unique inside its beat, or a list), found with root.querySelector.
import type { ReactNode } from "react";
import { BEATS, JOURNEY } from "./content";
import { Cursor, type BeatVariant } from "./parts";

/** the copy of one beat: headline, one sentence, and a handwritten line with a double underline; the step number stands left of it */
function Copy({ i }: { i: number }) {
  const b = BEATS[i];
  return (
    <div className="jn-copy" data-r="copy">
      <div className="jn-num" data-r="num" aria-hidden>{b.n}</div>
      <div className="jn-mask">
        <h3 data-r="h">{b.headline}</h3>
      </div>
      <p className="jn-body" data-r="bd">{b.text}</p>
      <div className="jn-noteline">
        <p className="jn-nomore jn-hand" data-r="nm">{b.note}</p>
        <svg className="jn-ul" viewBox="0 0 100 10" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden>
          <path data-r="ap" pathLength={1} d="M1 3.6 C 25 2.2, 60 4.2, 99 2.8" />
          <path data-r="ap" pathLength={1} d="M3 6.4 C 30 5.2, 65 7, 96 5.6" />
        </svg>
      </div>
    </div>
  );
}

/** one beat: big faint numeral (the only number: the beat is not labelled again), copy, card (+ hand cursor where it clicks) */
export function BeatBlock({ i, bv }: { i: number; bv: BeatVariant }) {
  const Card = bv.Card;
  return (
    <div className="jn-beat" data-beat={i}>
      <Copy i={i} />
      <div className="jn-cardwrap" data-r="wrap" style={{ ["--w" as string]: `${bv.width}px` }}>
        <Card />
        {bv.cursor && <Cursor />}
      </div>
    </div>
  );
}

export const Closing = ({ cta }: { cta: ReactNode }) => (
  <div className="jn-closing" data-r="closing">
    <h2 data-r="cl1">{JOURNEY.end}</h2>
    <div className="btns" data-r="cl2">{cta}</div>
  </div>
);

export const Header = ({ id }: { id?: string }) => (
  <div className="jn-hdr" data-r="hdr">
    <div className="jn-eyebrow">{JOURNEY.label}</div>
    <h2 id={id}>{JOURNEY.title}</h2>
    <div className="jn-hand">{JOURNEY.note}</div>
  </div>
);
