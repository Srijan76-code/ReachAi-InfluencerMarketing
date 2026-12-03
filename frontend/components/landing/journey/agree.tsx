// Beat 3, Agree. A two-pane inbox: the deals list (a third) and the open thread with Tomás (two thirds). The reply comes in,
// ReachAI reads what it means, a draft counter waits for YOUR approval, you send it, he meets in the middle, and you Agree.
// The list keeps pace: each deal's status and the price on the table change as the thread moves.
import { CREATORS, THREAD, TOMAS, type Creator } from "./content";
import { cursorPath, eq, placeCursor, put, refs, ripple, seg, setLeftTop, setText, sine, typeInto } from "./anim";
import { ChannelMark } from "./icons";
import { Check, Photo, type BeatVariant, type Scene } from "./parts";
import "./agree.css";

const Spark = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6L8 1z" />
  </svg>
);

/** the words of this card (the figures match the other cards: Tomás, one video, a flat fee) */
const SAY = {
  them1: "Thanks! A dedicated video is $320, with 30 days of usage rights.",
  time1: "Tue 9:12",
  time2: "Tue 11:40",
  sentAt: "You · Tue 9:41",
  sent: "Sent from your Gmail",
  terms: "$270 flat fee",
  terms2: "1 video · 30 days of usage",
  agreed: "Agreed at $270",
  agreed2: "Flat fee for one video",
  budget: 1000,
} as const;

type Status = "wait" | "turn" | "agreed";
const LABEL: Record<Status, string> = { wait: "Waiting", turn: "Your turn", agreed: "Agreed" };

/** what each deal shows at the start: its status and the price on the table */
const ROWS: Record<Creator["key"], { s: Status; price: string }> = {
  tomas: { s: "wait", price: "" },
  nia: { s: "turn", price: "$560" },
  jonas: { s: "wait", price: "$150" },
};

/** Tomás's deal over the beat: the status and the number on the table */
const tomasAt = (m: number): { s: Status; price: string } =>
  m < 0.1 ? { s: "wait", price: "" } : m < 0.46 ? { s: "turn", price: "$320" } : m < 0.6 ? { s: "wait", price: "$240" } : m < 0.82 ? { s: "turn", price: "$270" } : { s: "agreed", price: "$270" };

function setStatus(el: HTMLElement, s: Status) {
  if (el.dataset.s !== s) el.dataset.s = s;
  setText(el, LABEL[s]);
}

/** one row of the list: avatar, name over a status pill, the price on the right */
function Row({ c, selected }: { c: Creator; selected: boolean }) {
  const start = ROWS[c.key];
  return (
    <div className={`ag-li${selected ? " sel" : ""}`} data-r="li" aria-current={selected || undefined}>
      <Photo c={c} size={40} />
      <div className="ag-li-t">
        <div className="ag-li-n"><span className="jn-t2m">{c.first}</span><span className="ag-price" data-r="la">{start.price}</span></div>
        <span className="ag-s" data-r="ls" data-s={start.s}>{LABEL[start.s]}</span>
      </div>
    </div>
  );
}

function List() {
  return (
    <div className="ag-list">
      <div className="ag-hd">
        <span className="jn-t2m">Deals</span>
        <span className="ag-count">{CREATORS.length}</span>
      </div>
      <div className="ag-rows">
        {CREATORS.map((c) => <Row c={c} selected={c.key === TOMAS.key} key={c.key} />)}
      </div>
      <div className="ag-sum">
        <span className="jn-t3">Agreed so far</span>
        <div className="ag-sum-v"><b className="jn-mono" data-r="sv">$0</b><span className="jn-t3">of ${SAY.budget.toLocaleString("en-US")}</span></div>
        <div className="ag-bar"><i data-r="bar" /></div>
      </div>
    </div>
  );
}

/** a message from the creator, with its time and what ReachAI read in it */
function Incoming({ ref1, read, time, text, readRef }: { ref1: string; read: string; time: string; text: string; readRef: string }) {
  return (
    <div className="ag-msg" data-r={ref1}>
      <div className="ag-bub in">{text}</div>
      <div className="ag-meta">
        <span>{time}</span>
        <span className="ag-read" data-r={readRef}><Spark />{read}</span>
      </div>
    </div>
  );
}

function Thread() {
  return (
    <div className="ag-thread">
      <div className="ag-hd">
        <Photo c={TOMAS} size={36} />
        <div className="ag-who">
          <span className="jn-t2m">{TOMAS.name}</span>
          <span className="jn-t3 ag-via"><ChannelMark channel="email" size={12} />Email via Gmail</span>
        </div>
        <span className="ag-s" data-r="hs" data-s="wait">{LABEL.wait}</span>
      </div>
      <div className="ag-empty jn-t3" data-r="em"><Check size={12} w={2} />Your pitch went out Tue 9:02. No reply yet.</div>
      <div className="ag-body">
        <Incoming ref1="m1" readRef="rd1" read={THREAD.read1} time={SAY.time1} text={SAY.them1} />

        <div className="ag-msg out" data-r="dr">
          <div className="ag-lab">
            <span className="draft" data-r="dn1"><span className="jn-pill warn">Draft for you</span><span className="jn-t3">inside your $287 limit</span></span>
            <span className="jn-t3 done" data-r="dn2">{SAY.sentAt}</span>
          </div>
          <div className="ag-bub out">
            <span className="face dash" data-r="bgd" />
            <span className="face fill" data-r="bgs" />
            <span className="tx" data-r="dt" />
            <span className="tx ghost" data-r="ds">{THREAD.draft}</span>
          </div>
          <div className="ag-foot">
            <div className="ag-acts" data-r="act">
              <div className="jn-btn sm ag-edit"><span className="t">Edit</span></div>
              <div className="jn-btn sm" data-r="b1"><span className="t">Approve and send</span><span className="jn-ripple" data-r="rip1" /></div>
            </div>
            <div className="ag-sent jn-t3" data-r="st"><Check size={12} w={2.2} />{SAY.sent}</div>
          </div>
        </div>

        <Incoming ref1="m3" readRef="rd2" read={THREAD.read2} time={SAY.time2} text={THREAD.them2} />

        <div className="ag-end">
          <div className="ag-ask">
            <div className="ag-terms" data-r="tm"><b>{SAY.terms}</b><span className="jn-t3">{SAY.terms2}</span></div>
            <div className="jn-btn agree sm" data-r="b2">
              <span className="bg2" data-r="bg" />
              <span className="t" data-r="t1">Agree $270</span>
              <span className="t" data-r="t2" style={{ opacity: 0 }}><Check size={14} w={2} />Agreed</span>
              <span className="jn-ripple" data-r="rip2" />
            </div>
          </div>
          <div className="ag-dock" data-r="dock">
            <div className="ag-dock-h"><span className="ag-tick"><Check size={11} w={2.4} /></span><b>{SAY.agreed}</b><span className="jn-t3">{SAY.agreed2}</span></div>
            <div className="ag-chips">
              <div className="chip"><span className="jn-t3">Link</span><b className="jn-mono">reach-ai…/r/tomas</b></div>
              <div className="chip"><span className="jn-t3">Code</span><b className="jn-mono">TOMAS10</b></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** the thread plays on the beat clock; the list follows it */
const scene: Scene = (root, m, t) => {
  const r = refs(root);
  const wrap = r.one("wrap");
  const card = wrap.querySelector<HTMLElement>(".jn-card");
  const W = card?.offsetWidth ?? 600, H = card?.offsetHeight ?? 440;

  // the list: Tomás's row tracks the thread, the totals count up when the deal is agreed
  const tm = tomasAt(m);
  const ls = r.all("ls"), la = r.all("la");
  setStatus(ls[0], tm.s);
  setStatus(r.one("hs"), tm.s);
  setText(la[0], tm.price);
  setText(la[1], ROWS.nia.price);
  setText(la[2], ROWS.jonas.price);
  const total = eq(seg(m, 0.82, 0.9));
  setText(r.one("sv"), `$${Math.round(270 * total)}`);
  r.one("bar").style.transform = `scaleX(${(270 / SAY.budget) * total})`;

  // the thread
  const in1 = eq(seg(m, 0.04, 0.1));
  put(r.one("em"), 1 - eq(seg(m, 0.01, 0.05)), 0, 0, 1);
  put(r.one("m1"), in1, 0, 8 * (1 - in1), 1);
  const rd1 = eq(seg(m, 0.12, 0.17));
  put(r.one("rd1"), rd1, 0, 3 * (1 - rd1), 1);
  const dr = eq(seg(m, 0.2, 0.25));
  put(r.one("dr"), dr, 0, 8 * (1 - dr), 1);
  typeInto(r.one("dt"), THREAD.draft, seg(m, 0.23, 0.35));
  // approve: press, then the dashed draft becomes a sent message
  const press1 = seg(m, 0.435, 0.455) * (1 - seg(m, 0.455, 0.48));
  r.one("b1").style.transform = `scale(${1 - 0.03 * press1})`;
  const sent = sine(seg(m, 0.47, 0.53));
  put(r.one("bgd"), 1 - sent);
  put(r.one("bgs"), sent);
  put(r.one("dt"), 1 - sent);
  put(r.one("ds"), sent);
  put(r.one("dn1"), 1 - sent);
  put(r.one("dn2"), sent);
  put(r.one("act"), 1 - sent);
  put(r.one("st"), sent);
  const in2 = eq(seg(m, 0.56, 0.62));
  put(r.one("m3"), in2, 0, 8 * (1 - in2), 1);
  const rd2 = eq(seg(m, 0.64, 0.69));
  put(r.one("rd2"), rd2, 0, 3 * (1 - rd2), 1);
  // agree: press, then green "Agreed", then the tracking link and promo code take the button's place
  const b2in = eq(seg(m, 0.66, 0.71));
  const press2 = seg(m, 0.795, 0.815) * (1 - seg(m, 0.815, 0.84));
  const ag = sine(seg(m, 0.82, 0.88));
  const askOut = 1 - sine(seg(m, 0.9, 0.95));
  const b2 = r.one("b2");
  put(r.one("tm"), b2in * askOut, 0, 0, 1);
  put(b2, b2in * askOut, 0, 0, 1);
  b2.style.transform = `translate3d(0,0,0) scale(${1 - 0.03 * press2})`;
  r.one("bg").style.opacity = String(ag);
  r.one("t1").style.opacity = String(1 - seg(ag, 0, 0.45));
  r.one("t2").style.opacity = String(seg(ag, 0.55, 1));
  const dock = eq(seg(m, 0.9, 0.96));
  put(r.one("dock"), dock, 0, 6 * (1 - dock), 1);
  // the hand: one visit to each button
  const t1 = seg(m, 0.36, 0.435), t2 = seg(m, 0.72, 0.795);
  const useSecond = m > 0.6;
  const btn = useSecond ? b2 : r.one("b1");
  const cp = cursorPath(btn, wrap, eq(useSecond ? t2 : t1), W + 24, H - 4);
  const rip = r.one(useSecond ? "rip2" : "rip1");
  setLeftTop(rip, cp.ex - 60 - cp.b.x, cp.ey - cp.b.y);
  ripple(r.one("rip1"), useSecond ? 0 : seg(m, 0.445, 0.56));
  ripple(r.one("rip2"), useSecond ? seg(m, 0.805, 0.9) : 0);
  const show = useSecond ? seg(m, 0.72, 0.745) * (1 - sine(seg(m, 0.9, 0.95))) : seg(m, 0.36, 0.385) * (1 - sine(seg(m, 0.53, 0.58)));
  placeCursor(r.one("cur"), cp.x, cp.y, show, 1 - 0.14 * (useSecond ? press2 : press1), t);
};

function AgreeCard() {
  return (
    <div className="jn-card">
      <div className="jn-layer ag">
        <List />
        <Thread />
      </div>
    </div>
  );
}

export const AGREE: BeatVariant = { Card: AgreeCard, scene, width: 600, cursor: true };
