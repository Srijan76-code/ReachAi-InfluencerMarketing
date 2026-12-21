// Beat 2, Reach out. One message, written from the creator's own video. It is a draft: the founder sends it,
// from Gmail, Instagram, X or LinkedIn, and a follow-up is set. One calm sequence, four beats:
// who it is for, the video it came from, the message written, then the follow-up and the places it can go.
import { PITCH, TOMAS } from "./content";
import { eq, put, refs, seg, sine, typeInto, typeSegs, vis } from "./anim";
import { Photo, type BeatVariant, type Scene } from "./parts";
import { REACH_CHANNELS, ReachMark } from "./reach-marks";
import "./reach.css";

const SOURCE = TOMAS.meta.split(" · ").slice(0, 2).join(" · ");
const WORDS = PITCH.pre.length + PITCH.quote.length + PITCH.post.length;
/** where in the typing the quote starts and ends (0..1), so the video row can light up as the quote is written */
const Q0 = PITCH.pre.length / WORDS;
const Q1 = (PITCH.pre.length + PITCH.quote.length) / WORDS;

const Clock = () => (
  <svg className="clk" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
    <circle cx="8" cy="8" r="6.4" />
    <g data-r="hand" style={{ transformOrigin: "8px 8px" }}><path d="M8 8V4.4" /></g>
  </svg>
);

function ReachCard() {
  return (
    <div className="jn-card">
      <div className="jn-layer ra">
        <div className="ra-head" data-r="hd">
          <Photo c={TOMAS} size={32} />
          <div className="who">
            <span className="nm">{TOMAS.name}</span>
            <span className="sj" data-r="sub" />
          </div>
          <span className="dr">Draft</span>
        </div>

        <div className="ra-src" data-r="src">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={TOMAS.post} alt="" loading="lazy" decoding="async" draggable={false} />
          <svg className="pl" viewBox="0 0 16 16" aria-hidden><circle cx="8" cy="8" r="8" /><path d="M6.4 4.9 11 8l-4.6 3.1z" /></svg>
          <div className="tx">
            <span className="nm">{TOMAS.postTitle}</span>
            <span className="sj">{SOURCE}</span>
          </div>
        </div>

        <p className="ra-body"><span data-r="s1" /><span className="hl" data-r="s2" /><span data-r="s3" /><i className="jn-caret" data-r="c1" /></p>

        <div className="ra-foot" data-r="ft">
          <span className="fu"><Clock />{PITCH.followUp}</span>
          <span className="chs">
            {REACH_CHANNELS.map((c) => (
              <span className="ch" data-r="chan" key={c.key}><ReachMark channel={c.key} /></span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

const scene: Scene = (root, m) => {
  const r = refs(root);
  // 1 who it is for
  const h = eq(seg(m, 0, 0.08));
  put(r.one("hd"), h, 0, 6 * (1 - h), 1);
  typeInto(r.one("sub"), PITCH.subject, seg(m, 0.06, 0.15));
  // 2 the video it comes from
  const s = eq(seg(m, 0.14, 0.22));
  put(r.one("src"), s, 0, 6 * (1 - s), 1);
  // 3 the message, written; the video row takes the quote's colour while the quote is written and keeps it
  const t = seg(m, 0.24, 0.64);
  typeSegs([r.one("s1"), r.one("s2"), r.one("s3")], [PITCH.pre, PITCH.quote, PITCH.post], t);
  vis(r.one("c1"), m > 0.24 && m < 0.66);
  r.one("src").style.setProperty("--on", sine(seg(t, Q0, Q1)).toFixed(3));
  // 4 the follow-up, then the places it can go, one after another
  const f = eq(seg(m, 0.68, 0.76));
  put(r.one("ft"), f, 0, 6 * (1 - f), 1);
  r.one("hand").style.transform = `rotate(${120 * sine(seg(m, 0.7, 0.84))}deg)`;
  r.all("chan").forEach((c, i) => {
    const a = 0.76 + 0.045 * i;
    put(c, eq(seg(m, a, a + 0.07)), 0, 0, 1);
  });
};

export const REACH: BeatVariant = { Card: ReachCard, scene, width: 460 };
