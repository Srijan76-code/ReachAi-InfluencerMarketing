// Beat 1, Find: paste the site, ReachAI reads it, three creators who fit appear with a fit score. One idea, three objects
// (a header, the site field, the creator rows), one calm sequence that lands on a still frame:
//   type the site, a "Read" mark, the field glides up, the rows rise one by one while each fit ring fills and its number counts.
// The look follows the pictures of the problem page (small sentence-case label with a hairline, rows with a soft fill and a ring).
import { Search } from "lucide-react";
import { PLATFORM_MARKS } from "@/lib/platformMarks";
import { CREATORS, TYPED } from "./content";
import { eq, lerp, put, refs, seg, setText, sine, typeInto, vis } from "./anim";
import { Check, Photo, type BeatVariant, type Scene } from "./parts";
import "./find.css";

const RING = 50.27; // circumference of the fit ring (r = 8)
const SLIDE = 100; // how far the field starts below its resting place, so it opens in the middle of the card

function FindCard() {
  return (
    <div className="jn-card fd">
      <div className="jn-layer">
        <div className="fd-head">
          <span className="fd-label"><Search size={12} strokeWidth={1.75} aria-hidden />Find creators</span>
          <span className="fd-label fd-order" data-r="order">Best fit first</span>
        </div>
        <div className="fd-body">
          <div className="fd-field" data-r="field">
            <span className="fd-ph" data-r="ph">Paste your website</span>
            <span className="fd-pre" data-r="pre">https://</span>
            <span data-r="url" />
            <i className="jn-caret" data-r="caret" />
            <span className="fd-read" data-r="read"><Check size={12} w={2} />Read</span>
          </div>
          <div className="fd-rows">
            {CREATORS.map((c) => (
              <div className="fd-row" data-r="row" key={c.key}>
                <Photo c={c} size={40} />
                <div className="fd-main">
                  <div className="fd-name">{c.name}</div>
                  <div className="fd-sub">
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden><path d={PLATFORM_MARKS.youtube} /></svg>
                    {c.meta.split(" · ")[1]}
                  </div>
                </div>
                <svg className="fd-ring" viewBox="0 0 20 20" fill="none" aria-hidden>
                  <circle cx="10" cy="10" r="8" stroke="var(--jn-line2)" strokeWidth="2" />
                  <circle data-r="arc" cx="10" cy="10" r="8" stroke="var(--jn-ink)" strokeWidth="2" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING} />
                </svg>
                <span className="fd-score jn-mono" data-r="score">{c.fit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const scene: Scene = (root, m) => {
  const r = refs(root);

  // 1. type the site (the field sits in the middle of the body)
  const typing = seg(m, 0.06, 0.3);
  put(r.one("ph"), 1 - eq(seg(m, 0.04, 0.08)));
  put(r.one("pre"), eq(seg(m, 0.04, 0.08)));
  typeInto(r.one("url"), TYPED.url, typing);
  vis(r.one("caret"), m > 0.04 && m < 0.36);

  // 2. read: a mark appears, then the field glides up to its resting place
  const read = eq(seg(m, 0.32, 0.37));
  put(r.one("read"), read, 0, 0, lerp(0.92, 1, read));
  put(r.one("field"), 1, 0, SLIDE * (1 - sine(seg(m, 0.42, 0.56))), 1);

  // 3. the creators rise one by one, each fit ring fills and its number counts
  r.all("row").forEach((row, i) => {
    const a = 0.52 + 0.07 * i;
    const o = eq(seg(m, a, a + 0.08));
    put(row, o, 0, 8 * (1 - o), 1);
    const k = eq(seg(m, a + 0.04, a + 0.18));
    r.all("arc")[i].style.strokeDashoffset = String(RING * (1 - (CREATORS[i].fit / 100) * k));
    setText(r.all("score")[i], Math.round(CREATORS[i].fit * k));
  });
  put(r.one("order"), eq(seg(m, 0.82, 0.88)));
};

export const FIND: BeatVariant = { Card: FindCard, scene, width: 460 };
