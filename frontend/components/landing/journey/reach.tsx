// Beat 2, Reach out. Three ways to show it, for the owner to compare:
//  A  one message written from their video, sent from Gmail, then a follow-up
//  B  the same message, rewritten for each channel
//  C  three creators, each with a first line from their own video
import { CREATORS, PITCH, TOMAS } from "./content";
import { clamp, eq, lerp, put, refs, seg, sine, typeInto, typeSegs, vis } from "./anim";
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

/* ---------------- A: one message, written from their video ---------------- */

function ReachA() {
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

const sceneA: Scene = (root, m) => {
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

/* ---------------- B: one message, rewritten for each channel ---------------- */

// when each channel is the one on show: [from, to] in beat progress; email comes back at the end
const SPANS: [number, number][][] = [[[0.04, 0.38], [0.84, 1.02]], [[0.38, 0.54]], [[0.54, 0.68]], [[0.68, 0.84]]];
const activeness = (m: number, i: number) => Math.max(...SPANS[i].map(([a, b]) => seg(m, a - 0.02, a + 0.02) * (1 - seg(m, b - 0.02, b + 0.02))));

function ReachB() {
  return (
    <div className="jn-card">
      <div className="jn-layer rb">
        <div className="rb-tabs">
          {CHANNELS.map((c) => (
            <div className="rb-tab" data-r="tab" key={c}><ChannelMark channel={c} size={16} /><span>{PITCH.channels[c].label}</span></div>
          ))}
        </div>
        <div className="rb-box">
          <div className="rb-to"><Photo c={TOMAS} size={28} /><span className="jn-t2m">{TOMAS.name}</span><span className="jn-t3 rb-hint">same ask, rewritten for each channel</span></div>
          <div className="rb-sub jn-t3" data-r="sub"><span>Subject</span> {PITCH.subject}</div>
          <div className="rb-msgs">
            {CHANNELS.map((c) => <div className="rb-msg" data-r="msg" key={c}>{PITCH.channels[c].text}</div>)}
          </div>
        </div>
        <div className="rb-foot">
          {CHANNELS.map((c) => (
            <span className={`rb-note${c === "email" ? " go" : ""}`} data-r="fnote" key={c}>{c === "email" ? <Check size={12} /> : null}{PITCH.channels[c].note}{c === "email" ? "" : ", copy ready"}</span>
          ))}
        </div>
        <FollowUp />
      </div>
    </div>
  );
};

const sceneB: Scene = (root, m) => {
  const r = refs(root);
  const t0 = eq(seg(m, 0.01, 0.06));
  r.all("tab").forEach((tab, i) => {
    const a = activeness(m, i);
    put(tab, t0, 0, 4 * (1 - t0), 1);
    tab.style.setProperty("--on", a.toFixed(3));
  });
  const msgs = r.all("msg");
  const starts = [0.08, 0.4, 0.56, 0.7];
  const lens = [0.26, 0.1, 0.1, 0.11];
  msgs.forEach((msg, i) => {
    put(msg, activeness(m, i));
    typeInto(msg, PITCH.channels[CHANNELS[i]].text, seg(m, starts[i], starts[i] + lens[i]));
  });
  put(r.one("sub"), activeness(m, 0));
  r.all("fnote").forEach((n, i) => put(n, activeness(m, i)));
  followUp(root, m, 0.88, 0.94);
};

/* ---------------- C: three creators in one pass ---------------- */

function ReachC() {
  return (
    <div className="jn-card">
      <div className="jn-layer rc">
        <div className="jn-hrow"><span className="jn-t2m">Three personal first lines</span><span className="jn-t3">each from their own video</span></div>
        <div className="rc-rows">
          {CREATORS.map((c) => (
            <div className="rc-row" data-r="row" key={c.key}>
              <Photo c={c} size={44} />
              <div className="rc-main">
                <div className="jn-t2m">{c.name}</div>
                <div className="rc-line"><span data-r="ln" /><i className="jn-caret" data-r="car" /></div>
                <div className="jn-t3 rc-from">From “{c.postTitle}”</div>
              </div>
              <div className="rc-st" data-r="rst"><ChannelMark channel="email" size={14} /><span>Sent</span><Check size={12} w={2.2} /></div>
            </div>
          ))}
        </div>
        <FollowUp />
      </div>
    </div>
  );
}

const sceneC: Scene = (root, m) => {
  const r = refs(root);
  r.all("row").forEach((row, i) => {
    const a = 0.03 + 0.26 * i;
    const o = eq(seg(m, a, a + 0.05));
    put(row, o, 0, 8 * (1 - o), 1);
    typeInto(r.all("ln")[i], PITCH.each[i].text, seg(m, a + 0.05, a + 0.2));
    vis(r.all("car")[i], m > a + 0.05 && m < a + 0.22);
    const s = eq(seg(m, a + 0.21, a + 0.25));
    put(r.all("rst")[i], s, 0, 0, lerp(0.9, 1, s));
  });
  followUp(root, m, 0.8, 0.9);
};

export const REACH: Record<"a" | "b" | "c", BeatVariant> = {
  a: { Card: ReachA, scene: sceneA, width: 500, strike: 0.64 },
  b: { Card: ReachB, scene: sceneB, width: 500, strike: 0.46 },
  c: { Card: ReachC, scene: sceneC, width: 500, strike: 0.76 },
};
