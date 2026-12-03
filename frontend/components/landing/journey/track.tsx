// Beat 4, Track and rebook. A scoreboard: the sum, then one row per creator with views against signups, the cost of one
// signup and a verdict, ending in actions (record the payment you made, rebook).
// Numbers add up: 19 + 14 + 11 = 44 signups, $270 + $150 + $560 = $980, $980 / 44 = $22.27.
import { CREATORS, TOMAS, JONAS, NIA, type Creator } from "./content";
import { eq, fmtN, lerp, put, refs, seg, setText, sine } from "./anim";
import { Check, Photo, Pill, type BeatVariant, type Scene } from "./parts";
import "./track.css";

const ORDER: Creator[] = [TOMAS, JONAS, NIA]; // most signups first
const MAX_VIEWS = Math.max(...CREATORS.map((c) => c.views));
const MAX_SIGNUPS = Math.max(...CREATORS.map((c) => c.signups));
const TOTAL = { signups: CREATORS.reduce((n, c) => n + c.signups, 0), spent: CREATORS.reduce((n, c) => n + c.paid, 0) };
const PER = TOTAL.spent / TOTAL.signups;
const tone = (c: Creator) => (c.verdict === "Rebook" ? "good" : "bad");

/** the one-line reason under each name (short, so every row has the same shape) */
const WHY: Record<Creator["key"], string> = { tomas: "Most signups", jonas: "Cheapest signups", nia: "Fewest signups" };

const PayNote = () => (
  <div className="tk-pay jn-t3" data-r="pay">
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="8" cy="8" r="6.5" /><path d="M5.2 8.2l2 2 3.6-4" /></svg>
    <span>Payments: you record each one. We never move money.</span>
  </div>
);

/** the summary: the one big number on the left, two supporting figures on the right sharing the table's right edge */
const Totals = () => (
  <div className="tk-top" data-r="tot">
    <div className="tk-hero"><b className="jn-mono" data-r="t1">0</b><span className="jn-t3">signups in 14 days</span></div>
    <dl className="tk-sub">
      <div><dt className="jn-t3">Spent</dt><dd className="jn-mono" data-r="t3">$0</dd></div>
      <div><dt className="jn-t3">Per signup</dt><dd className="jn-mono" data-r="t2">$0.00</dd></div>
    </dl>
  </div>
);

/** count the numbers of one row up: every [data-v] inside it, t 0..1 */
function countRow(row: HTMLElement, t: number) {
  row.querySelectorAll<HTMLElement>("[data-v]").forEach((e) => {
    const v = Number(e.dataset.v) * t;
    setText(e, e.dataset.f === "$" ? "$" + v.toFixed(2) : e.dataset.f === "%" ? v.toFixed(1) + "%" : fmtN(v));
  });
}

/** the highlight: good rows tint green, the skipped row dims */
const highlight = (row: HTMLElement, h: number) => row.style.setProperty("--hi", h.toFixed(3));

function totals(root: HTMLElement, m: number, a: number, b: number) {
  const r = refs(root);
  const o = eq(seg(m, a, a + 0.05));
  put(r.one("tot"), o, 0, 8 * (1 - o), 1);
  const k = eq(seg(m, a + 0.02, b));
  setText(r.one("t1"), fmtN(TOTAL.signups * k));
  setText(r.one("t2"), "$" + (PER * k).toFixed(2));
  setText(r.one("t3"), "$" + fmtN(TOTAL.spent * k));
}

function Scoreboard() {
  return (
    <div className="jn-card">
      <div className="jn-layer tk">
        <Totals />
        <div className="tk-head jn-t3" data-r="head">
          <span className="h-cr">Creator</span>
          <span className="h-lg"><span className="tk-key v">Views</span><span className="tk-key s">Signups</span></span>
          <span className="h-r">Per signup</span>
          <span className="h-r">Status</span>
        </div>
        <div className="tk-rows">
          {ORDER.map((c) => (
            <div className="tk-row" data-r="row" data-tone={tone(c)} key={c.key}>
              <Photo c={c} size={40} />
              <div className="tk-nm">
                <div className="jn-t2m">{c.first}</div>
                <div className="jn-t3 tk-why" data-r="why">{WHY[c.key]}</div>
              </div>
              <div className="tk-bars">
                <div className="tk-line v"><div className="tk-bar v"><i data-r="vb" /></div><span className="jn-mono" data-v={c.views}>0</span></div>
                <div className="tk-line s"><div className="tk-bar s"><i data-r="sb" /></div><span className="jn-mono" data-v={c.signups}>0</span></div>
              </div>
              <div className="jn-mono tk-ps" data-v={c.perSignup} data-f="$">$0.00</div>
              <div className="tk-v">
                <Pill tone={tone(c)} data-r="verdict">{c.verdict}</Pill>
                <span className="tk-act" data-r="act"><span className="a1">Record ${c.paid} paid</span><span className="a2"><Check size={11} w={2.2} />Paid</span></span>
              </div>
            </div>
          ))}
        </div>
        <PayNote />
      </div>
    </div>
  );
}

const sceneScore: Scene = (root, m) => {
  const r = refs(root);
  put(r.one("head"), eq(seg(m, 0.04, 0.09)));
  r.all("row").forEach((row, i) => {
    const c = ORDER[i];
    const a = 0.08 + 0.11 * i;
    const o = eq(seg(m, a, a + 0.04));
    put(row, o, 0, 8 * (1 - o), 1);
    const k = eq(seg(m, a + 0.01, a + 0.17));
    countRow(row, k);
    r.sub(row, ".tk-bar.v i").style.transform = `scaleX(${((c.views / MAX_VIEWS) * k).toFixed(4)})`;
    r.sub(row, ".tk-bar.s i").style.transform = `scaleX(${((c.signups / MAX_SIGNUPS) * k).toFixed(4)})`;
    // the verdict first sits in the middle of its slot, then lifts to make room for the pay action below it
    const lift = eq(seg(m, 0.8 + 0.04 * i, 0.84 + 0.04 * i));
    put(r.all("verdict")[i], eq(seg(m, a + 0.17, a + 0.22)), 0, 15 * (1 - lift), lerp(0.85, 1, eq(seg(m, a + 0.17, a + 0.22))));
    // the verdict lands: good rows tint, the skipped row dims
    highlight(row, sine(seg(m, 0.7 + 0.03 * i, 0.78 + 0.03 * i)));
    put(r.all("why")[i], eq(seg(m, 0.76 + 0.03 * i, 0.82 + 0.03 * i)));
  });
  totals(root, m, 0.44, 0.66);
  put(r.one("pay"), eq(seg(m, 0.9, 0.95)));
  r.all("act").forEach((a, i) => {
    const s = 0.8 + 0.04 * i;
    const o = eq(seg(m, s, s + 0.04));
    put(a, o, 0, 4 * (1 - o), 1);
    const paid = sine(seg(m, 0.9 + 0.03 * i, 0.94 + 0.03 * i));
    r.sub(a, ".a1").style.opacity = String(1 - paid);
    r.sub(a, ".a2").style.opacity = String(paid);
  });
};

export const TRACK: BeatVariant = { Card: Scoreboard, scene: sceneScore, width: 620 };
