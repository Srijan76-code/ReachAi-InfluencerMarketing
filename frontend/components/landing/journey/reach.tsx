// Beat 2, Reach out. One message written from their video, sent from Gmail, then a follow-up.
import { PITCH, TOMAS } from "./content";
import { clamp, eq, put, refs, seg, sine, typeInto, typeSegs, vis } from "./anim";
import { ChannelMark, type Channel } from "./icons";
import { Check, Photo, type BeatVariant, type Scene } from "./parts";

const CHANNELS: Channel[] = ["email", "instagram", "x", "linkedin"];

const FollowUp = () => (
  <div className="jn-fu" data-r="fu">
    <div className="l">
      <svg className="clk" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
        <circle cx="10" cy="10" r="8" />
        <g data-r="hand" style={{ transformOrigin: "10px 10px" }}><path d="M10 10V5" /></g>
      </svg>
      <span>{PITCH.followUp}</span>
    </div>
    <div className="jn-tog"><span>{PITCH.autopilot}</span><span className="tr"><span className="fill" data-r="fill" /><span className="kn" data-r="kn" /></span></div>
  </div>
);

/** the follow-up row: fades in, the clock hand ticks four times, the autopilot switch turns on */
function followUp(root: HTMLElement, m: number, a: number, b: number) {
  const r = refs(root);
  const fo = eq(seg(m, a, a + 0.05));
  put(r.one("fu"), fo, 0, 6 * (1 - fo), 1);
  const k = seg(m, a, b) * 4.999, tk = Math.floor(k);
  r.one("hand").style.transform = `rotate(${(tk + eq(clamp(k - tk))) * 30}deg)`;
  const g = sine(seg(m, b - 0.03, b + 0.04));
  r.one("fill").style.opacity = String(g);
  r.one("kn").style.transform = `translateX(${16 * g}px)`;
}

function ReachCard() {
  return (
    <div className="jn-card">
      <div className="jn-layer ra">
        <div className="ra-top">
          <div className="ra-video" data-r="vid">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TOMAS.post} alt="" draggable={false} />
            <span className="ra-play" aria-hidden />
            <span className="ra-vt">{TOMAS.postTitle}</span>
            <span className="ra-from" data-r="from"><Check size={10} w={2.2} />In their video</span>
          </div>
          <div className="ra-mail">
            <div className="ra-to"><Photo c={TOMAS} size={28} /><div><div className="jn-t3">To</div><div className="jn-t2m">{TOMAS.name}</div></div><span className="jn-t3 ra-via">via Gmail</span></div>
            <div className="ra-sub"><span className="jn-t3">Subject</span> <span data-r="sub" /></div>
            <div className="ra-body"><span data-r="s1" /><span className="hl" data-r="s2" /><span data-r="s3" /><i className="jn-caret" data-r="c1" /></div>
          </div>
        </div>
        <div className="ra-chans">
          {CHANNELS.map((c) => (
            <div className="ra-ch" data-r="chan" key={c}>
              <span className="ic"><ChannelMark channel={c} size={18} /></span>
              <span className="nm">{PITCH.channels[c].label}</span>
              <span className={`st${c === "email" ? " go" : ""}`} data-r="st">{PITCH.channels[c].note}</span>
            </div>
          ))}
        </div>
        <FollowUp />
      </div>
    </div>
  );
}

const scene: Scene = (root, m) => {
  const r = refs(root);
  const v = eq(seg(m, 0.02, 0.1));
  put(r.one("vid"), v, 0, 8 * (1 - v), 1);
  typeInto(r.one("sub"), PITCH.subject, seg(m, 0.08, 0.14));
  typeSegs([r.one("s1"), r.one("s2"), r.one("s3")], [PITCH.pre, PITCH.quote, PITCH.post], seg(m, 0.14, 0.5));
  vis(r.one("c1"), m > 0.14 && m < 0.52);
  put(r.one("from"), eq(seg(m, 0.32, 0.37)), 0, 0, 1);
  r.all("chan").forEach((c, i) => {
    const a = 0.52 + 0.025 * i;
    const o = eq(seg(m, a, a + 0.05));
    put(c, o, 0, 5 * (1 - o), 1);
    // only Gmail is sent by ReachAI: it lights up in full ink; the others stay quiet ("You send it")
    const on = i === 0 ? sine(seg(m, 0.62, 0.68)) : 0;
    c.style.setProperty("--on", on.toFixed(3));
    const st = r.all("st")[i];
    st.style.color = i === 0 ? `color-mix(in srgb,var(--jn-good) ${(on * 100).toFixed(0)}%,var(--jn-sub))` : "";
  });
  followUp(root, m, 0.74, 0.84);
};

/** strike: where in the beat (0..1) the "No more" line is struck out */
export const REACH: BeatVariant = { Card: ReachCard, scene, width: 500, strike: 0.64 };
