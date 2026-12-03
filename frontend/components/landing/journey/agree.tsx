// Beat 3, Agree. The real conversation, in natural sentences: the creator's reply, ReachAI reading what it means, a draft
// counter that waits for YOUR approval, their answer, and your Agree click. Two layouts to compare:
//  A  a deals list on the left (Your turn / Waiting / Agreed) and the open thread on the right
//  B  a strip of creators on top and one wide chat below
import { CREATORS, THREAD, TOMAS } from "./content";
import { cursorPath, eq, placeCursor, put, refs, ripple, seg, setLeftTop, sine, typeInto } from "./anim";
import { ChannelMark } from "./icons";
import { Check, Photo, type BeatVariant, type Scene } from "./parts";

const Spark = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6L8 1z" />
  </svg>
);

/** the open conversation with Tomás: reply, read, draft, approve, answer, read, agree */
function Thread() {
  return (
    <div className="ag-thread">
      <div className="ag-head"><Photo c={TOMAS} size={28} /><span className="jn-t2m">{TOMAS.name}</span><span className="jn-t3 ag-via"><ChannelMark channel="email" size={12} />Gmail</span></div>
      <div className="ag-msg" data-r="m1"><div className="ag-b">{THREAD.them1}</div><span className="ag-t">Tue 9:12</span></div>
      <div className="ag-read" data-r="rd1"><Spark />ReachAI read this: <b>{THREAD.read1}</b></div>
      <div className="ag-draft" data-r="dr">
        <div className="ag-dn">
          <span data-r="dn1" className="jn-t3">{THREAD.draftNote}</span>
          <span data-r="dn2" className="jn-t3 sent"><Check size={11} w={2.2} />Sent from your Gmail</span>
        </div>
        <div className="ag-b" data-r="dt" />
        <div className="ag-act" data-r="act"><div className="jn-btn sm" data-r="b1"><span className="t">Approve and send</span><span className="jn-ripple" data-r="rip1" /></div></div>
      </div>
      <div className="ag-msg" data-r="m3"><div className="ag-b">{THREAD.them2}</div><span className="ag-t">Tue 11:40</span></div>
      <div className="ag-read" data-r="rd2"><Spark />ReachAI read this: <b>{THREAD.read2}</b></div>
      <div className="ag-end">
        <div className="jn-btn agree sm" data-r="b2">
          <span className="bg2" data-r="bg" />
          <span className="t" data-r="t1">Agree $270</span>
          <span className="t" data-r="t2" style={{ opacity: 0 }}><Check size={14} w={2} />Agreed</span>
          <span className="jn-ripple" data-r="rip2" />
        </div>
        <div className="ag-dock" data-r="dock"><span className="chip"><span className="jn-t3">Tracking link</span>reach-ai…/r/tomas</span><span className="chip"><span className="jn-t3">Promo code</span><b className="jn-mono">TOMAS10</b></span></div>
      </div>
    </div>
  );
}

const STATE = (m: number): ["wait" | "turn" | "agreed", string] =>
  m < 0.1 ? ["wait", "Waiting for reply"] : m < 0.46 ? ["turn", "Your turn"] : m < 0.6 ? ["wait", "Waiting for reply"] : m < 0.82 ? ["turn", "Your turn"] : ["agreed", "Agreed · $270"];

function setState(el: HTMLElement, s: ["wait" | "turn" | "agreed", string]) {
  if (el.dataset.s !== s[0]) el.dataset.s = s[0];
  if (el.textContent !== s[1]) el.textContent = s[1];
}

/** the part both layouts share: the thread plays on the beat clock; `layout` only changes who else is shown */
const threadScene = (root: HTMLElement, m: number, t: number) => {
  const r = refs(root);
  const wrap = r.one("wrap");
  const card = wrap.querySelector<HTMLElement>(".jn-card");
  const W = card?.offsetWidth ?? 540, H = card?.offsetHeight ?? 420;
  put(r.one("m1"), eq(seg(m, 0.04, 0.1)), 0, 8 * (1 - eq(seg(m, 0.04, 0.1))), 1);
  const rd1 = eq(seg(m, 0.12, 0.17));
  put(r.one("rd1"), rd1, 0, 4 * (1 - rd1), 1);
  const dr = eq(seg(m, 0.2, 0.25));
  put(r.one("dr"), dr, 0, 8 * (1 - dr), 1);
  typeInto(r.one("dt"), THREAD.draft, seg(m, 0.23, 0.35));
  // approve: press, then the draft becomes a sent message
  const press1 = seg(m, 0.435, 0.455) * (1 - seg(m, 0.455, 0.48));
  r.one("b1").style.transform = `scale(${1 - 0.03 * press1})`;
  const sent = sine(seg(m, 0.47, 0.53));
  put(r.one("dn1"), 1 - sent);
  put(r.one("dn2"), sent);
  put(r.one("act"), 1 - sent);
  const m3 = eq(seg(m, 0.56, 0.62));
  put(r.one("m3"), m3, 0, 8 * (1 - m3), 1);
  const rd2 = eq(seg(m, 0.64, 0.69));
  put(r.one("rd2"), rd2, 0, 4 * (1 - rd2), 1);
  // agree: press, then green "Agreed", then the tracking link and promo code appear where the button was
  const b2in = eq(seg(m, 0.66, 0.71));
  const press2 = seg(m, 0.795, 0.815) * (1 - seg(m, 0.815, 0.84));
  const ag = sine(seg(m, 0.82, 0.88));
  const b2 = r.one("b2");
  put(b2, b2in * (1 - sine(seg(m, 0.9, 0.95))), 0, 0, 1);
  b2.style.transform = `translate3d(0,0,0) scale(${1 - 0.03 * press2})`;
  r.one("bg").style.opacity = String(ag);
  r.one("t1").style.opacity = String(1 - seg(ag, 0, 0.45));
  r.one("t2").style.opacity = String(seg(ag, 0.55, 1));
  put(r.one("dock"), eq(seg(m, 0.9, 0.96)), 0, 6 * (1 - eq(seg(m, 0.9, 0.96))), 1);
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

/* ---------------- A: list + thread ---------------- */

function AgreeA() {
  return (
    <div className="jn-card">
      <div className="jn-layer ag a">
        <div className="ag-list">
          <div className="jn-t3 ag-lh">Deals</div>
          {CREATORS.map((c) => (
            <div className="ag-li" data-r="li" key={c.key}>
              <Photo c={c} size={32} />
              <div><div className="jn-t2m">{c.first}</div><div className="ag-s" data-r="ls" data-s={c.key === "nia" ? "turn" : "wait"}>{c.key === "nia" ? "Your turn" : "Waiting for reply"}</div></div>
            </div>
          ))}
        </div>
        <Thread />
      </div>
    </div>
  );
}

const sceneA: Scene = (root, m, t) => {
  const r = refs(root);
  const list = r.all("li");
  list.forEach((li, i) => put(li, eq(seg(m, 0.01 + 0.03 * i, 0.06 + 0.03 * i)), 0, 0, 1));
  const ls = r.all("ls");
  setState(ls[0], STATE(m));
  if (m > 0.3) setState(ls[1], ["turn", "Asks $560 · two videos"]);
  threadScene(root, m, t);
};

/* ---------------- B: strip + one chat ---------------- */

function AgreeB() {
  return (
    <div className="jn-card">
      <div className="jn-layer ag b">
        <div className="ag-strip">
          {CREATORS.map((c) => (
            <div className={`ag-chip${c.key === "tomas" ? " open" : ""}`} data-r="li" key={c.key}>
              <Photo c={c} size={30} />
              <div><div className="jn-t2m">{c.first}</div><div className="ag-s" data-r="ls" data-s={c.key === "nia" ? "turn" : "wait"}>{c.key === "nia" ? "Your turn" : "Waiting"}</div></div>
            </div>
          ))}
        </div>
        <Thread />
      </div>
    </div>
  );
}

const sceneB: Scene = (root, m, t) => {
  const r = refs(root);
  r.all("li").forEach((li, i) => put(li, eq(seg(m, 0.01 + 0.03 * i, 0.06 + 0.03 * i)), 0, 0, 1));
  const ls = r.all("ls");
  const s = STATE(m);
  setState(ls[0], [s[0], s[0] === "wait" ? "Waiting" : s[1]]);
  if (m > 0.3) setState(ls[1], ["turn", "Your turn"]);
  threadScene(root, m, t);
};

export const AGREE: Record<"a" | "b", BeatVariant> = {
  a: { Card: AgreeA, scene: sceneA, width: 560, cursor: true, strike: 0.84 },
  b: { Card: AgreeB, scene: sceneB, width: 520, cursor: true, strike: 0.84 },
};
