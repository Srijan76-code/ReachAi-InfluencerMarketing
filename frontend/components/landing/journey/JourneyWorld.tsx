// The markup of the journey: header, four beats (big numeral, copy and product card) and the closing line.
// Pure markup, no motion. Journey.tsx moves it (animated tree) or lays it out as a list (phones, reduced motion);
// each beat's scene (find.tsx, reach.tsx, agree.tsx, track.tsx) drives its card from a local progress `m`.
// Contract: every animated piece has data-r="<name>" (unique inside its beat, or a list), found with root.querySelector.
import type { ReactNode } from "react";
import { BEATS, JOURNEY } from "./content";
import { Cursor, type BeatVariant } from "./parts";
import type { CardLook } from "./variants";

/** the copy of one beat: headline, one sentence and the handwritten "No more" line that is struck out as the card plays */
function Copy({ i }: { i: number }) {
  const b = BEATS[i];
  return (
    <div className="jn-copy" data-r="copy">
      <div className="jn-mask">
        <h3 data-r="h">{b.headline}</h3>
      </div>
      <p className="jn-body" data-r="bd">{b.text}</p>
      <p className="jn-nomore jn-hand" data-r="nm">
        {JOURNEY.noMore}{" "}
        <span className="jn-st">
          {b.no}
          <i data-r="stl" />
        </span>
      </p>
    </div>
  );
}

/** one beat: big faint numeral (the only number: the beat is not labelled again), copy, card (+ hand cursor where it clicks) */
export function BeatBlock({ i, bv, look }: { i: number; bv: BeatVariant; look: CardLook }) {
  const Card = bv.Card;
  return (
    <div className="jn-beat" data-beat={i} data-look={look}>
      <div className="jn-num" data-r="num" aria-hidden>{BEATS[i].n}</div>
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
