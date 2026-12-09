// ONE window of "your AI" that carries the whole story (Dec 9 redesign, docs/plans/use-it-from-your-ai-design-research.md §Dec 9).
// The research agreed: one object that keeps its place and changes state (Granola, Zapier, Apple's pinned product), the conversation
// as the content, tool calls as one quiet line, the human's yes as a visible press. The window never moves; its title bar, its
// composer and the "ReachAI" chip persist from step to step, and only the conversation (one page per step) changes.
//
//   0 Connect  the setup line is pasted and sent; the AI reads the steps and shows a sign-in code; an approval sheet rises with the
//              same code, both copies underline together, Approve is pressed; the status dot fills and the ReachAI chip lands in the bar
//   1 Any AI   "What's waiting for me?"; a switcher in the title bar moves through five apps while the campaign card doesn't move a pixel
//   2 Ask      the sentence is typed once; "Search YouTube? Uses 1 credit" waits for Allow; the credit count ticks on the press; the card
//              folds into one tool line; three creators arrive with their fair prices; "3 drafts saved. Nothing sent." word by word
//   3 Approve  replies stack up overnight as the clock runs; in the morning the stack becomes "3 drafts need your OK"; Send is pressed
//
// The markup is the FINISHED state of each page (the phone stack shows it as is). drawWindow() draws any moment from the step that is
// on and each page's own progress (0..1). Only transform, opacity, filter and clip-path change. One curve for entrances (eq, the
// site's ease-out-quint); exits are faster than entrances.
import { ArrowUp } from "lucide-react";
import { clamp, eq, seg, typeInto } from "../journey/anim";
import { CHAT } from "./content";
import { osmo, sm } from "./ease";
import { Tick } from "./icons";

const Img = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" width={24} height={24} />
);

export const SW_W = 54;                           // one app in the title-bar switcher
const ROLL = 16;                                  // one line of a rolling label in the title bar
const TITLES = ["New chat", CHAT.connect.title, CHAT.any.title];

/** page = only this step's page, finished (for the phone stack); otherwise every page, for the live scene */
export function AiWindow({ only }: { only?: number }) {
  const show = (i: number) => only === undefined || only === i;
  const c = CHAT;
  const still = only !== undefined;
  const app = still ? [0, 1, 4, 4][only] : 0;
  return (
    <div className={`aw${still ? " still" : ""}`} data-aw>
      <div className="aw-bar">
        <span className="lt">
          <span className="dots" aria-hidden><i /><i /><i /></span>
          <span className="app roll"><span className="stk" data-app style={{ transform: `translateY(${-app * ROLL}px)` }}>{c.apps.map((a) => <span key={a}>{a}</span>)}</span></span>
        </span>
        <span className="mid">
          <span className="ttl roll" data-ttl><span className="stk" data-ttls style={{ transform: `translateY(${-(still ? (only ? 2 : 1) : 2) * ROLL}px)` }}>{TITLES.map((t) => <span key={t}>{t}</span>)}</span></span>
          <span className="sw" data-sw>
            <span className="hl" data-hl />
            {c.apps.map((a) => <span key={a} className="it" data-swi>{a}</span>)}
          </span>
        </span>
        <span className="rt">
          <span className="slot">
            <span className="cred roll" data-cred><span className="stk" data-creds style={{ transform: `translateY(${-ROLL}px)` }}>{c.ask.credits.map((t) => <span key={t}>{t}</span>)}</span></span>
            <span className="clk roll" data-clk><span className="stk" data-clks style={{ transform: `translateY(${-(c.approve.times.length - 1) * ROLL}px)` }}>{c.approve.times.map((t) => <span key={t}>{t}</span>)}</span></span>
          </span>
          <span className="chip" data-chip><i />ReachAI</span>
        </span>
      </div>

      <div className="aw-body">
        {show(0) && (
          <div className="pg p0" data-pg>
            <p className="you" data-p0="you">{c.connect.line}</p>
            <p className="tool" data-p0="tool"><i className="st" data-p0="st" /><span className="swap"><span className="a" data-p0="ta">{c.connect.tool[0]}</span><span className="b" data-p0="tb">{c.connect.tool[1]}</span></span></p>
            <p className="say" data-p0="say">{c.connect.say}</p>
            <div className="code" data-p0="code">
              <p className="cd"><span data-p0="g">{c.connect.code[0]}</span><span className="dash">-</span><span data-p0="g">{c.connect.code[1]}</span><i className="ul" data-p0="ul" /></p>
              <p className="stat"><i className="dot" data-p0="dot" /><span className="swap"><span className="a" data-p0="wa">{c.connect.status[0]}</span><span className="b" data-p0="wb">{c.connect.status[1]}</span></span></p>
            </div>
          </div>
        )}
        {show(1) && (
          <div className="pg p1" data-pg>
            <p className="you" data-p1="you">{c.any.you}</p>
            <div className="card" data-p1="card">
              <p className="h"><span>{c.any.card.h}</span><span className="tag">{c.any.card.tag}</span></p>
              {c.any.card.rows.map(([k, v]) => <p key={k} className="r"><span>{k}</span><b>{v}</b></p>)}
            </div>
          </div>
        )}
        {show(2) && (
          <div className="pg p2" data-pg>
            <p className="you" data-p2="you">{c.ask.you}</p>
            <div className="work">
              <p className="tool" data-p2="tool"><i className="st" data-p2="st" /><span className="swap"><span className="a" data-p2="ta">{c.ask.tool[0]}</span><span className="b" data-p2="tb">{c.ask.tool[1]}</span></span></p>
              <ul className="ppl">
                {c.ask.creators.map((p) => (
                  <li key={p.name} data-p2="row"><Img src={p.img} /><span className="nm">{p.name}</span><span className="mt">{p.meta}</span><span className="pr" data-p2="pr" data-fair={p.fair}>${p.fair}</span></li>
                ))}
              </ul>
              <div className="perm" data-p2="perm">
                <p className="h">{c.ask.perm.h}</p>
                <p className="s">{c.ask.perm.s}</p>
                <p className="btns"><span className="b no">{c.ask.perm.no}</span><span className="b yes" data-p2="yes">{c.ask.perm.yes}</span></p>
              </div>
            </div>
            <p className="sum" data-p2="sum">{c.ask.done.split(" ").map((w, i) => <span key={i} data-p2="w">{w} </span>)}</p>
          </div>
        )}
        {show(3) && (
          <div className="pg p3" data-pg>
            <div className="zone">
              <div className="night" data-p3="night">
                <p className="nt">{c.approve.night}</p>
                <div className="stack">
                  {c.approve.notes.map((n, i) => (
                    <div key={n.name} className="note" data-p3="note"><Img src={n.img} /><span className="nm">{n.name}</span><span className="wh">{n.what}</span><span className="tm">{c.approve.times[i + 1]}</span></div>
                  ))}
                </div>
              </div>
              <div className="morn" data-p3="morn">
                <p className="h"><span className="n">{c.approve.notes.length}</span>{c.approve.need}</p>
                <ul>{c.approve.notes.map((n) => <li key={n.name}><Img src={n.img} /><span className="nm">{n.name}</span><span className="wh">{n.what}</span></li>)}</ul>
                <p className="foot">
                  <span className="send" data-p3="send"><span className="a" data-p3="sa">{c.approve.send}</span><span className="b" data-p3="sb"><Tick />{c.approve.sent}</span></span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="aw-cmp">
        <p className="fld"><span className="hint" data-ph>{c.placeholder}</span><span className="tx" data-tx /></p>
        <span className="snd" data-go><ArrowUp size={14} strokeWidth={2} aria-hidden /></span>
      </div>

      {!still && (
        <div className="aw-sheet" data-sheet>
          <p className="h">{c.connect.sheet.h}</p>
          <p className="s">{c.connect.sheet.s}</p>
          <p className="cd"><span>{c.connect.code.join("-")}</span><i className="ul" data-sul /></p>
          <span className="ok" data-sok>{c.connect.sheet.ok}</span>
        </div>
      )}
    </div>
  );
}

// ---------------- the animation ----------------

type El = HTMLElement;
const put = (e: El | null | undefined, o: number, tf = "none", b = 0) => {
  if (!e) return;
  e.style.opacity = o.toFixed(3);
  e.style.transform = tf;
  e.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
};
/** arriving content: fades in, rises a little and sharpens from a small blur */
const arrive = (e: El | null | undefined, t: number, y = 8, b = 4) => put(e, t, `translate3d(0,${((1 - t) * y).toFixed(2)}px,0)`, (1 - t) * b);
/** a two-state label: the old one slides up and blurs out, the new one comes up from below (they overlap, never queue) */
const swap = (a: El, b: El, t: number) => {
  put(a, 1 - sm(clamp(t * 1.6)), `translate3d(0,${(-6 * t).toFixed(2)}px,0)`, 4 * t);
  put(b, sm(clamp(t * 1.4 - 0.4)), `translate3d(0,${(6 * (1 - t)).toFixed(2)}px,0)`, 4 * (1 - t));
};
const press = (e: El, t: number) => { e.style.transform = `scale(${(1 - 0.04 * Math.sin(Math.PI * t)).toFixed(4)})`; };
const tick = (root: El, t: number) => { const p = root.querySelector<SVGPathElement>("[data-tk]"); if (p) p.style.strokeDashoffset = clamp(1 - t).toFixed(3); };
const TINT = [[24, 23, 21], [20, 20, 20], [12, 12, 12], [20, 21, 24], [17, 19, 23]];

type Refs = { [k: string]: El[] };
const cache = new WeakMap<El, Refs>();
function refs(root: El): Refs {
  let r = cache.get(root);
  if (r) return r;
  r = {};
  root.querySelectorAll<El>("[data-p0],[data-p1],[data-p2],[data-p3]").forEach((e) => {
    const key = e.dataset.p0 ? `0${e.dataset.p0}` : e.dataset.p1 ? `1${e.dataset.p1}` : e.dataset.p2 ? `2${e.dataset.p2}` : `3${e.dataset.p3}`;
    (r![key] ||= []).push(e);
  });
  for (const k of ["pg", "app", "ttl", "ttls", "sw", "hl", "swi", "cred", "creds", "clk", "clks", "chip", "ph", "tx", "go", "sheet", "sul", "sok"]) {
    r[k] = Array.from(root.querySelectorAll<El>(`[data-${k}]`));
  }
  cache.set(root, r);
  return r;
}
const one = (r: Refs, k: string) => r[k]?.[0];

export type WinState = {
  /** the step that is on (-1 before the first) */
  J: number;
  /** the step that was on before, and how far the change of page has gone (0..1, real time) */
  prev: number;
  sw: number;
  /** each step's own progress (0..1); steps before J are 1, after J are 0 */
  m: number[];
};

/** where the switcher is (0..4, fractional while it glides), from step 1's progress */
const appPos = (J: number, m1: number) => {
  if (J < 1) return 0;
  if (J > 1) return 4;
  let pos = 0;
  for (const a of [0.32, 0.48, 0.64, 0.8]) pos += osmo(seg(m1, a - 0.04, a + 0.04));
  return pos;
};

export function drawWindow(root: El, st: WinState) {
  const r = refs(root);
  const { J, m } = st;
  const f = (i: number) => (i < J ? 1 : i > J ? 0 : m[i]);

  // ---------- pages: the one that is on; the one before it leaves up and out, faster than the new one arrives ----------
  r.pg.forEach((pg, i) => {
    const on = i === J || (J < 0 && i === 0);
    const leaving = i === st.prev && i !== J && st.sw < 1;
    pg.style.visibility = on || leaving ? "visible" : "hidden";
    if (leaving) put(pg, 1 - eq(clamp(st.sw * 1.8)), `translate3d(0,${(-16 * eq(st.sw)).toFixed(2)}px,0)`, 4 * st.sw);
    else if (on) put(pg, J < 0 ? 1 : eq(clamp(st.prev < 0 ? 1 : st.sw * 1.4 - 0.25)));
  });

  // ---------- title bar ----------
  const pos = appPos(J, f(1));
  one(r, "app")!.style.transform = `translateY(${(-pos * ROLL).toFixed(2)}px)`;
  const tint = TINT[0].map((_, k) => {
    const lo = Math.floor(pos), hi = Math.min(4, lo + 1), t = pos - lo;
    return Math.round(TINT[lo][k] + (TINT[hi][k] - TINT[lo][k]) * t);
  });
  root.style.setProperty("--aw-bg", `rgba(${tint.join(",")},0.84)`);
  root.classList.toggle("mono", pos > 1.5 && pos < 2.5);
  const swOn = J === 1 ? eq(seg(f(1), 0.16, 0.24)) : 0;
  const tIdx = J < 0 || (J === 0 && f(0) < 0.15) ? 0 : J === 0 ? 1 : 2;
  one(r, "ttls")!.style.transform = `translateY(${(-tIdx * ROLL).toFixed(2)}px)`;
  put(one(r, "ttl"), 1 - swOn);
  put(one(r, "sw"), swOn, `translate3d(0,${((1 - swOn) * 4).toFixed(2)}px,0)`, (1 - swOn) * 3);
  one(r, "hl")!.style.transform = `translateX(${(pos * SW_W).toFixed(2)}px)`;
  r.swi.forEach((e, i) => { e.style.color = Math.abs(pos - i) < 0.5 ? "#0a0a0a" : "rgba(214,211,202,0.62)"; });
  // the ReachAI chip lands once you approve, and stays for the rest of the story (the one thing that persists)
  const chip = J > 0 ? 1 : J === 0 ? eq(seg(f(0), 0.9, 0.97)) : 0;
  put(one(r, "chip"), chip, `translate3d(0,${((1 - chip) * 4).toFixed(2)}px,0) scale(${(0.92 + 0.08 * chip).toFixed(4)})`, (1 - chip) * 3);
  // credits while you ask (they tick on the Allow press), the clock overnight
  const cred = J === 2 ? eq(seg(f(2), 0.3, 0.36)) : 0;
  put(one(r, "cred"), cred);
  one(r, "creds")!.style.transform = `translateY(${(-osmo(seg(f(2), 0.465, 0.52)) * ROLL).toFixed(2)}px)`;
  const clk = J === 3 ? eq(seg(f(3), 0, 0.05)) : 0;
  put(one(r, "clk"), clk);
  let ci = 0;
  [0.06, 0.24, 0.42].forEach((a) => { ci += osmo(seg(f(3), a, a + 0.05)); });
  ci += osmo(seg(f(3), 0.62, 0.68));
  one(r, "clks")!.style.transform = `translateY(${(-ci * ROLL).toFixed(2)}px)`;

  // ---------- composer: the pasted line (0) and the typed sentence (2) ----------
  const tx = one(r, "tx")!, ph = one(r, "ph")!, go = one(r, "go")!;
  let text = "", tOn = 0, sendP = -1;
  if (J === 0) {
    const p = seg(f(0), 0.03, 0.09), gone = f(0) >= 0.155;
    if (p > 0 && !gone) { text = CHAT.connect.line; tOn = eq(p); }
    sendP = seg(f(0), 0.12, 0.155);
  } else if (J === 2) {
    const p = seg(f(2), 0.01, 0.2), gone = f(2) >= 0.245;
    if (p > 0 && !gone) { text = "x"; tOn = 1; typeInto(tx, CHAT.ask.you, p); }
    sendP = seg(f(2), 0.21, 0.245);
  }
  const memo = tx as El & { _n?: number };
  if (J === 0 && text) { if (tx.textContent !== text) tx.textContent = text; memo._n = -1; }
  if (!text && tx.textContent) { tx.textContent = ""; memo._n = -1; }
  tx.classList.toggle("typing", J === 2 && f(2) > 0.01 && f(2) < 0.21);
  put(tx, J === 0 ? tOn : text ? 1 : 0, "none", J === 0 ? (1 - tOn) * 4 : 0);
  tx.classList.toggle("sel", J === 0 && f(0) > 0.03 && f(0) < 0.12);
  ph.style.opacity = text ? "0" : "1";
  go.classList.toggle("ready", !!text);
  press(go, sendP > 0 && sendP < 1 ? sendP : 0);

  // ---------- the approval sheet (step 0 only) ----------
  const sheet = one(r, "sheet");
  if (sheet) {
    const up = J === 0 ? eq(seg(f(0), 0.6, 0.68)) * (1 - eq(seg(f(0), 0.82, 0.88))) : 0;
    sheet.style.visibility = up > 0.001 ? "visible" : "hidden";
    sheet.style.transform = `translate3d(0,${((1 - up) * 104).toFixed(2)}%,0)`;
    const ok = one(r, "sok")!;
    press(ok, seg(f(0), 0.77, 0.8));
    ok.classList.toggle("down", f(0) > 0.775 && f(0) < 0.82);
  }

  // ---------- page 0: connect ----------
  if (J <= 0 || st.prev === 0) {
    const x = f(0);
    arrive(one(r, "0you"), eq(seg(x, 0.15, 0.24)), 10, 4);
    arrive(one(r, "0tool"), eq(seg(x, 0.26, 0.32)));
    swap(one(r, "0ta")!, one(r, "0tb")!, sm(seg(x, 0.38, 0.42)));
    one(r, "0st")!.classList.toggle("done", x >= 0.4);
    arrive(one(r, "0say"), eq(seg(x, 0.42, 0.49)));
    arrive(one(r, "0code"), eq(seg(x, 0.47, 0.55)), 10, 4);
    r["0g"].forEach((g, i) => arrive(g, eq(seg(x, 0.5 + i * 0.03, 0.56 + i * 0.03)), 0, 6));
    // the two copies of the code underline at the same moment, so you can see they match
    const u = eq(seg(x, 0.7, 0.74)) * (1 - sm(seg(x, 0.8, 0.84)));
    [one(r, "0ul"), one(r, "sul")].forEach((e) => { if (e) { e.style.transform = `scaleX(${u.toFixed(4)})`; e.style.opacity = u > 0 ? "1" : "0"; } });
    const done = sm(seg(x, 0.86, 0.9));
    one(r, "0dot")!.style.setProperty("--on", done.toFixed(3));
    swap(one(r, "0wa")!, one(r, "0wb")!, sm(seg(x, 0.87, 0.92)));
  }

  // ---------- page 1: any AI (the card never moves; only the window around it changes) ----------
  if (J === 1 || st.prev === 1) {
    const x = f(1);
    arrive(one(r, "1you"), eq(seg(x, 0.02, 0.1)), 10, 4);
    arrive(one(r, "1card"), eq(seg(x, 0.1, 0.2)), 10, 4);
  }

  // ---------- page 2: ask ----------
  if (J === 2 || st.prev === 2) {
    const x = f(2);
    arrive(one(r, "2you"), eq(seg(x, 0.245, 0.31)), 10, 4);
    // the permission card waits for a yes, then folds into one tool line
    const pin = eq(seg(x, 0.33, 0.4));
    const fold = eq(seg(x, 0.5, 0.57));
    const perm = one(r, "2perm")!;
    perm.style.opacity = (pin * (1 - sm(seg(x, 0.52, 0.57)))).toFixed(3);
    perm.style.transform = `translate3d(0,${((1 - pin) * 8).toFixed(2)}px,0)`;
    perm.style.clipPath = `inset(0 0 ${(fold * 76).toFixed(2)}% 0 round 14px)`;
    perm.style.filter = (1 - pin) * 4 > 0.05 ? `blur(${((1 - pin) * 4).toFixed(2)}px)` : "none";
    const yes = one(r, "2yes")!;
    press(yes, seg(x, 0.46, 0.49));
    yes.classList.toggle("down", x > 0.465 && x < 0.5);
    arrive(one(r, "2tool"), eq(seg(x, 0.53, 0.58)), 0, 3);
    swap(one(r, "2ta")!, one(r, "2tb")!, sm(seg(x, 0.68, 0.72)));
    one(r, "2st")!.classList.toggle("done", x >= 0.7);
    // the creators arrive whole, a beat apart; each price lands just after its row (found, then priced)
    r["2row"].forEach((row, i) => arrive(row, eq(seg(x, 0.7 + i * 0.025, 0.76 + i * 0.025)), 6, 4));
    r["2pr"].forEach((pr, i) => { pr.textContent = `$${Math.round(+pr.dataset.fair! * eq(seg(x, 0.72 + i * 0.025, 0.8 + i * 0.025)))}`; });
    r["2w"].forEach((w, i) => arrive(w, eq(seg(x, 0.84 + i * 0.012, 0.88 + i * 0.012)), 0, 6));
  }

  // ---------- page 3: approve (slow at night, quick in the morning) ----------
  if (J === 3 || st.prev === 3) {
    const x = f(3);
    const night = one(r, "3night")!, morn = one(r, "3morn")!;
    const at = [0.06, 0.24, 0.42];
    const arr = at.map((a) => eq(seg(x, a, a + 0.06)));
    r["3note"].forEach((e, i) => {
      // newest in front; the ones behind sit a little higher, smaller and fainter (a stack, like notifications)
      let d = 0;
      for (let j = i + 1; j < at.length; j++) d += osmo(seg(x, at[j], at[j] + 0.06));
      put(e, arr[i] * (1 - 0.22 * d), `translate3d(0,${(-14 * d - (1 - arr[i]) * 16).toFixed(2)}px,0) scale(${(1 - 0.05 * d).toFixed(4)})`, (1 - arr[i]) * 4);
      e.style.zIndex = String(10 + i);
    });
    const mo = eq(seg(x, 0.66, 0.76));
    const nOut = eq(seg(x, 0.62, 0.68));
    put(night, (x > 0 ? 1 : 0) * (1 - nOut), `scale(${(1 - 0.04 * nOut).toFixed(4)})`, nOut * 4);
    morn.style.opacity = mo > 0 ? "1" : "0";
    morn.style.clipPath = `inset(0 0 ${((1 - mo) * 100).toFixed(2)}% 0 round 16px)`;
    const send = one(r, "3send")!;
    press(send, seg(x, 0.84, 0.87));
    swap(one(r, "3sa")!, one(r, "3sb")!, sm(seg(x, 0.87, 0.91)));
    send.classList.toggle("sent", x >= 0.88);
    tick(send, seg(x, 0.89, 0.93));
  }
}
