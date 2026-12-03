// Beat 3, Agree. A real conversation with Tomás, with the other creators in a slim rail on the side (owner, Dec 4).
// He asks $320, ReachAI drafts your counter ($240), you approve it, he meets you at $270, and you say yes.
// Only the founder agrees: the one button is the only thing that does. The header says whose turn it is; when the deal is
// made Tomás gets a green tick in the rail. No timers: all of it is a function of m.
import { TOMAS, JONAS, NIA, type Creator } from "./content";
import { cursorPath, eq, placeCursor, put, refs, ripple, seg, setLeftTop, sine, typeInto } from "./anim";
import { ChannelMark } from "./icons";
import { Check, Photo, type BeatVariant, type Scene } from "./parts";
import "./agree.css";

/** the words of this card (the figures match the other cards: Tomás, one video, a flat fee) */
const SAY = {
  terms: "One video, 30 days of usage",
  limit: "Inside your $287 limit",
  ask: "Happy to. For one video it’s $320.",
  draft: "Could we do $240?",
  offer: "I can meet you at $270.",
  deal: "Deal. $270 it is.",
  price: 270,
} as const;

const RAIL: Creator[] = [TOMAS, NIA, JONAS];

function Rail() {
  return (
    <div className="ag-rail" aria-hidden>
      {RAIL.map((c) => (
        <div className={`ag-who${c.key === "tomas" ? " on" : ""}`} key={c.key}>
          <span className="ag-pic">
            <Photo c={c} size={40} className={c.key === "tomas" ? "ag-sel" : ""} />
            {c.key === "tomas" && <span className="ag-ok" data-r="ok"><Check size={10} w={2.2} /></span>}
          </span>
          <span className="ag-wn">{c.first}</span>
        </div>
      ))}
    </div>
  );
}

function AgreeCard() {
  return (
    <div className="jn-card">
      <div className="jn-layer ag">
        <Rail />
        <div className="ag-chat">
          <div className="ag-hd">
            <div className="ag-nm">
              <span className="ag-n">{TOMAS.name}</span>
              <span className="ag-s"><ChannelMark channel="email" size={12} />{SAY.terms}</span>
            </div>
            <div className="ag-state">
              <span className="jn-pill" data-r="sw" aria-hidden>Waiting</span>
              <span className="jn-pill warn" data-r="st" aria-hidden>Your turn</span>
              <span className="jn-pill good" data-r="sa">Agreed</span>
            </div>
          </div>

          <div className="ag-msgs">
            <div className="ag-msg them" data-r="m1"><div className="ag-b"><span className="ag-face fill" /><span className="ag-tx">{SAY.ask}</span></div></div>
            <div className="ag-msg me" data-r="m2">
              <span className="jn-pill warn" data-r="dp">Draft</span>
              <div className="ag-b" data-r="db">
                <span className="ag-face dash" data-r="fd" />
                <span className="ag-face ink" data-r="ff" />
                <span className="ag-tx">
                  <span className="ag-full">{SAY.draft}</span>
                  <span className="ag-typed" data-r="dt" />
                </span>
              </div>
            </div>
            <div className="ag-msg them" data-r="m3"><div className="ag-b"><span className="ag-face fill" /><span className="ag-tx">{SAY.offer}</span></div></div>
            <div className="ag-msg me" data-r="m4"><div className="ag-b ink"><span className="ag-face ink" /><span className="ag-tx">{SAY.deal}</span></div></div>
          </div>

          <div className="ag-foot">
            <span className="ag-s ag-lim" data-r="lim"><Check size={12} w={2} />{SAY.limit}</span>
            <div className="jn-btn sm agree" data-r="b">
              <span className="bg2" data-r="bg" />
              <span className="t" data-r="t1">Approve and send</span>
              <span className="t" data-r="t2" style={{ opacity: 0 }}>Agree ${SAY.price}</span>
              <span className="t" data-r="t3" style={{ opacity: 0 }}><Check size={14} w={2} />Agreed ${SAY.price}</span>
              <span className="jn-ripple" data-r="rip" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** the beat clock, in order: his ask, your draft (typed), you send, (he thinks), his offer, you agree, the deal */
const T = {
  m1: [0.03, 0.1], turn: [0.1, 0.14],
  m2: [0.17, 0.22], type: [0.2, 0.32], btn: [0.24, 0.3],
  go1: [0.32, 0.42], press1: [0.415, 0.455], ripple1: [0.42, 0.52], sent: [0.44, 0.5], btnOut: [0.46, 0.51], wait: [0.46, 0.5], hide1: [0.48, 0.53],
  m3: [0.58, 0.64], back: [0.62, 0.66], btn2: [0.64, 0.7],
  go2: [0.7, 0.8], press2: [0.8, 0.84], ripple2: [0.81, 0.9], agree: [0.83, 0.89], done: [0.84, 0.88], m4: [0.88, 0.94], ok: [0.88, 0.94], out: [0.92, 0.97],
} as const;
const SECOND = 0.56;
const s = (m: number, k: readonly [number, number]) => seg(m, k[0], k[1]);
const dip = (x: number) => Math.sin(Math.PI * x);

const scene: Scene = (root, m, t) => {
  const r = refs(root);
  const wrap = r.one("wrap");
  const card = wrap.querySelector<HTMLElement>(".jn-card");
  const W = card?.offsetWidth ?? 500, H = card?.offsetHeight ?? 380;

  // the messages arrive one at a time, each rising a few pixels into place
  (["m1", "m2", "m3", "m4"] as const).forEach((id) => {
    const a = eq(s(m, T[id]));
    put(r.one(id), a, 0, 8 * (1 - a), 1);
  });
  // your draft is typed, then you send it: the dashed outline turns into a solid bubble
  typeInto(r.one("dt"), SAY.draft, eq(s(m, T.type)));
  const sent = sine(s(m, T.sent));
  put(r.one("fd"), 1 - sent);
  put(r.one("ff"), sent);
  put(r.one("dp"), 1 - sent);
  r.one("db").style.setProperty("--k", sent.toFixed(3));

  // whose turn it is
  const turn1 = sine(s(m, T.turn)), wait = sine(s(m, T.wait)), back = sine(s(m, T.back)), done = sine(s(m, T.done));
  put(r.one("sw"), (1 - turn1) + wait * (1 - back));
  put(r.one("st"), turn1 * (1 - wait) + back * (1 - done));
  put(r.one("sa"), done);
  put(r.one("ok"), eq(s(m, T.ok)), 0, 0, 0.7 + 0.3 * eq(s(m, T.ok)));

  // the foot: the limit, then the one button (approve, then agree, then agreed)
  put(r.one("lim"), eq(s(m, T.btn)));
  const second = m >= SECOND;
  const btnOn = second ? eq(s(m, T.btn2)) : eq(s(m, T.btn)) * (1 - sine(s(m, T.btnOut)));
  const press = dip(s(m, second ? T.press2 : T.press1));
  const ag = sine(s(m, T.agree));
  const b = r.one("b");
  put(b, btnOn, 0, 0, 1 - 0.03 * press);
  r.one("bg").style.opacity = String(ag);
  r.one("t1").style.opacity = second ? "0" : "1";
  r.one("t2").style.opacity = String(second ? 1 - seg(ag, 0, 0.45) : 0);
  r.one("t3").style.opacity = String(seg(ag, 0.55, 1));

  // the hand: one visit to the button before you send, one before you agree
  const cp = cursorPath(b, wrap, eq(s(m, second ? T.go2 : T.go1)), W + 24, H - 4);
  setLeftTop(r.one("rip"), cp.ex - 60 - cp.b.x, cp.ey - cp.b.y);
  ripple(r.one("rip"), s(m, second ? T.ripple2 : T.ripple1));
  const show = second ? seg(m, T.go2[0], T.go2[0] + 0.03) * (1 - sine(s(m, T.out))) : seg(m, T.go1[0], T.go1[0] + 0.03) * (1 - sine(s(m, T.hide1)));
  placeCursor(r.one("cur"), cp.x, cp.y, show, 1 - 0.14 * press, t);
};

export const AGREE: BeatVariant = { Card: AgreeCard, scene, width: 500, cursor: true };
