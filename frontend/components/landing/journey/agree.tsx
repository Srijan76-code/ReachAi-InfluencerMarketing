// Beat 3, Agree. ONE conversation with Tomás, three rows and one button. He asks $320, ReachAI drafts your counter ($240),
// you approve it, he meets you at $270, and you say yes. Only the founder agrees: the button is the only thing that does.
// The header says whose turn it is; the row that settles the deal takes a quiet green tint. No timers: all of it is a function of m.
import { TOMAS } from "./content";
import { cursorPath, eq, lerp, placeCursor, put, refs, ripple, seg, setLeftTop, setText, sine } from "./anim";
import { ChannelMark } from "./icons";
import { Check, Photo, type BeatVariant, type Scene } from "./parts";
import "./agree.css";

/** the words of this card (the figures match the other cards: Tomás, one video, a flat fee) */
const SAY = {
  terms: "One video, 30 days of usage",
  limit: "Inside your $287 limit",
  ask: 320,
  counter: 240,
  deal: 270,
} as const;

const usd = (n: number) => `$${Math.round(n)}`;

function Row({ who, face, price, rowRef, children }: { who: string; face: React.ReactNode; price: string; rowRef: string; children?: React.ReactNode }) {
  return (
    <div className="ag-row" data-r={rowRef}>
      {children}
      {face}
      <div className="ag-tx">
        <div className="ag-line">
          <span className="ag-n">{who}</span>
          {rowRef === "r2" && <span className="jn-pill warn" data-r="dp">Draft</span>}
        </div>
        <span className="ag-s">{SAY.terms}</span>
      </div>
      <span className="ag-price" data-r={`p${rowRef.slice(1)}`}>{price}</span>
    </div>
  );
}

function AgreeCard() {
  return (
    <div className="jn-card">
      <div className="jn-layer ag">
        <div className="ag-hd">
          <Photo c={TOMAS} size={32} />
          <div className="ag-nm">
            <span className="ag-n">{TOMAS.name}</span>
            <span className="ag-s"><ChannelMark channel="email" size={12} />Email</span>
          </div>
          <div className="ag-state">
            <span className="jn-pill" data-r="sw" aria-hidden>Waiting</span>
            <span className="jn-pill warn" data-r="st" aria-hidden>Your turn</span>
            <span className="jn-pill good" data-r="sa">Agreed</span>
          </div>
        </div>

        <div className="ag-rows">
          <Row rowRef="r1" who="Tomás asks" price={usd(SAY.ask)} face={<Photo c={TOMAS} size={32} />}>
            <span className="ag-face fill" />
          </Row>
          <Row rowRef="r2" who="Your counter" price={usd(SAY.counter)} face={<span className="ag-you">You</span>}>
            <span className="ag-face dash" data-r="fd" />
            <span className="ag-face fill" data-r="ff" />
          </Row>
          <Row rowRef="r3" who="Tomás offers" price={usd(SAY.deal)} face={<Photo c={TOMAS} size={32} />}>
            <span className="ag-face fill" data-r="f3" />
          </Row>
        </div>

        <div className="ag-foot">
          <span className="ag-s ag-lim" data-r="lim"><Check size={12} w={2} />{SAY.limit}</span>
          <div className="jn-btn sm agree" data-r="b">
            <span className="bg2" data-r="bg" />
            <span className="t" data-r="t1">Approve and send</span>
            <span className="t" data-r="t2" style={{ opacity: 0 }}>Agree {usd(SAY.deal)}</span>
            <span className="t" data-r="t3" style={{ opacity: 0 }}><Check size={14} w={2} />Agreed {usd(SAY.deal)}</span>
            <span className="jn-ripple" data-r="rip" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** the beat clock, in order: his ask, your draft, you send, (he thinks), his offer, you agree */
const T = {
  r1: [0.02, 0.08], turn: [0.08, 0.12],
  r2: [0.15, 0.21], btn: [0.17, 0.23], count: [0.21, 0.3],
  go1: [0.3, 0.4], press1: [0.395, 0.435], ripple1: [0.4, 0.5], sent: [0.42, 0.48], btnOut: [0.44, 0.49], wait: [0.44, 0.48], hide1: [0.46, 0.51],
  r3: [0.56, 0.62], back: [0.6, 0.64], btn2: [0.62, 0.68],
  go2: [0.68, 0.78], press2: [0.78, 0.82], ripple2: [0.79, 0.88], agree: [0.81, 0.87], done: [0.82, 0.86], tint: [0.83, 0.89], out: [0.9, 0.95],
} as const;
const SECOND = 0.54;
const s = (m: number, k: readonly [number, number]) => seg(m, k[0], k[1]);
const dip = (x: number) => Math.sin(Math.PI * x);

const scene: Scene = (root, m, t) => {
  const r = refs(root);
  const wrap = r.one("wrap");
  const card = wrap.querySelector<HTMLElement>(".jn-card");
  const W = card?.offsetWidth ?? 460, H = card?.offsetHeight ?? 368;

  // the three rows arrive one at a time
  const a1 = eq(s(m, T.r1)), a2 = eq(s(m, T.r2)), a3 = eq(s(m, T.r3));
  put(r.one("r1"), a1, 0, 8 * (1 - a1), 1);
  put(r.one("r2"), a2, 0, 8 * (1 - a2), 1);
  put(r.one("r3"), a3, 0, 8 * (1 - a3), 1);
  // your counter: the figure is dialled down from his ask to yours, then you send it and the dashed draft turns solid
  setText(r.one("p2"), usd(lerp(SAY.ask, SAY.counter, eq(s(m, T.count)))));
  const sent = sine(s(m, T.sent));
  put(r.one("fd"), 1 - sent);
  put(r.one("ff"), sent);
  put(r.one("dp"), 1 - sent);
  r.one("f3").style.setProperty("--hi", sine(s(m, T.tint)).toFixed(3));

  // whose turn it is
  const turn1 = sine(s(m, T.turn)), wait = sine(s(m, T.wait)), back = sine(s(m, T.back)), done = sine(s(m, T.done));
  put(r.one("sw"), (1 - turn1) + wait * (1 - back));
  put(r.one("st"), turn1 * (1 - wait) + back * (1 - done));
  put(r.one("sa"), done);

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

export const AGREE: BeatVariant = { Card: AgreeCard, scene, width: 460, cursor: true };
