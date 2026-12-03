// Beat 4, Track and rebook. Three ways to tell it, for the owner to compare:
//  A  a scoreboard: the sum, then one row per creator with views against signups, the cost of one signup and a verdict
//  B  a funnel per creator: views, clicks, signups, cost, with the conversion between each step
//  C  like A, but it ends in actions: record the payment, rebook
// Numbers add up: 19 + 14 + 11 = 44 signups, $270 + $150 + $560 = $980, $980 / 44 = $22.27.
import { CREATORS, TOMAS, JONAS, NIA, type Creator } from "./content";
import { eq, fmtN, lerp, put, refs, seg, setText, sine } from "./anim";
import { Check, Photo, Pill, type BeatVariant, type Scene } from "./parts";

const ORDER: Creator[] = [TOMAS, JONAS, NIA]; // most signups first
const MAX_VIEWS = Math.max(...CREATORS.map((c) => c.views));
const MAX_SIGNUPS = Math.max(...CREATORS.map((c) => c.signups));
const TOTAL = { signups: CREATORS.reduce((n, c) => n + c.signups, 0), spent: CREATORS.reduce((n, c) => n + c.paid, 0) };
const PER = TOTAL.spent / TOTAL.signups;
const tone = (c: Creator) => (c.verdict === "Rebook" ? "good" : "bad");

const PayNote = () => (
  <div className="tk-pay jn-t3" data-r="pay">
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="8" cy="8" r="6.5" /><path d="M5.2 8.2l2 2 3.6-4" /></svg>
    <span>Payments: you record each one. We never move money.</span>
  </div>
);

const Totals = () => (
  <div className="tk-top" data-r="tot">
    <div className="tk-big"><b className="jn-mono" data-r="t1">0</b><span className="jn-t3">signups in 14 days</span></div>
    <div className="tk-big r"><b className="jn-mono" data-r="t2">$0.00</b><span className="jn-t3">per signup</span></div>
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
}

/* ---------------- A (and C): the scoreboard ---------------- */

function Scoreboard({ actions }: { actions?: boolean }) {
  return (
    <div className="jn-card">
      <div className="jn-layer tk">
        <Totals />
        <div className="tk-head jn-t3" data-r="head"><span /><span>Creator</span><span>Views against signups</span><span>Per signup</span><span /></div>
        {ORDER.map((c) => (
          <div className="tk-row" data-r="row" data-tone={tone(c)} key={c.key}>
            <Photo c={c} size={40} />
            <div className="tk-nm">
              <div className="jn-t2m">{c.first}</div>
              <div className="jn-t3 tk-why" data-r="why">{c.verdictWhy}</div>
            </div>
            <div className="tk-bars">
              <div className="tk-bar v"><i data-r="vb" /></div>
              <div className="tk-bar s"><i data-r="sb" /></div>
              <span className="jn-t3 tk-bl"><span className="jn-mono" data-v={c.views}>0</span> views · <span className="jn-mono" data-v={c.signups}>0</span> signups</span>
            </div>
            <div className="jn-mono tk-ps" data-v={c.perSignup} data-f="$">$0.00</div>
            <span className="tk-v">
              <Pill tone={tone(c)} data-r="verdict">{c.verdict}</Pill>
              {actions && c.verdict === "Rebook" && (
                <span className="tk-act" data-r="act"><span className="a1">Record ${c.paid} paid</span><span className="a2"><Check size={11} w={2.2} />Paid</span></span>
              )}
            </span>
          </div>
        ))}
        <PayNote />
      </div>
    </div>
  );
}

const sceneScore = (actions: boolean): Scene => (root, m) => {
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
    put(r.all("verdict")[i], eq(seg(m, a + 0.17, a + 0.22)), 0, 0, lerp(0.85, 1, eq(seg(m, a + 0.17, a + 0.22))));
    // the verdict lands: good rows tint, the skipped row dims
    highlight(row, sine(seg(m, 0.7 + 0.03 * i, 0.78 + 0.03 * i)));
    put(r.all("why")[i], eq(seg(m, 0.76 + 0.03 * i, 0.82 + 0.03 * i)));
  });
  totals(root, m, 0.44, 0.66);
  put(r.one("pay"), eq(seg(m, 0.9, 0.95)));
  if (actions) {
    r.all("act").forEach((a, i) => {
      const s = 0.8 + 0.04 * i;
      const o = eq(seg(m, s, s + 0.04));
      put(a, o, 0, 4 * (1 - o), 1);
      const paid = sine(seg(m, 0.9 + 0.03 * i, 0.94 + 0.03 * i));
      r.sub(a, ".a1").style.opacity = String(1 - paid);
      r.sub(a, ".a2").style.opacity = String(paid);
    });
  }
};

/* ---------------- B: a funnel per creator ---------------- */

const pct = (a: number, b: number) => (a / b) * 100;

function Funnel() {
  return (
    <div className="jn-card">
      <div className="jn-layer tk tb">
        <div className="jn-hrow"><span className="jn-t2m">From view to signup</span><span className="jn-t3">first 14 days, YouTube posts</span></div>
        {ORDER.map((c) => (
          <div className="tb-band" data-r="row" data-tone={tone(c)} key={c.key}>
            <div className="tb-who">
              <Photo c={c} size={34} />
              <div><div className="jn-t2m">{c.name}</div><div className="jn-t3 tk-why" data-r="why">{c.verdictWhy}</div></div>
              <Pill tone={tone(c)} data-r="verdict">{c.verdict}</Pill>
            </div>
            <div className="tb-steps">
              <div className="tb-st"><b className="jn-mono" data-v={c.views}>0</b><span className="jn-t3">views</span></div>
              <div className="tb-ar"><span className="jn-mono jn-t3" data-v={pct(c.clicks, c.views)} data-f="%">0%</span><i /></div>
              <div className="tb-st"><b className="jn-mono" data-v={c.clicks}>0</b><span className="jn-t3">clicks</span></div>
              <div className="tb-ar"><span className="jn-mono jn-t3" data-v={pct(c.signups, c.clicks)} data-f="%">0%</span><i /></div>
              <div className="tb-st"><b className="jn-mono" data-v={c.signups}>0</b><span className="jn-t3">signups</span></div>
              <div className="tb-ar"><i /></div>
              <div className="tb-st end"><b className="jn-mono" data-v={c.perSignup} data-f="$">$0.00</b><span className="jn-t3">each</span></div>
            </div>
          </div>
        ))}
        <Totals />
        <PayNote />
      </div>
    </div>
  );
}

const sceneFunnel: Scene = (root, m) => {
  const r = refs(root);
  r.all("row").forEach((row, i) => {
    const a = 0.04 + 0.15 * i;
    const o = eq(seg(m, a, a + 0.05));
    put(row, o, 0, 8 * (1 - o), 1);
    countRow(row, eq(seg(m, a + 0.02, a + 0.2)));
    put(r.all("verdict")[i], eq(seg(m, a + 0.2, a + 0.25)));
    highlight(row, sine(seg(m, 0.66 + 0.03 * i, 0.74 + 0.03 * i)));
    put(r.all("why")[i], eq(seg(m, 0.72 + 0.03 * i, 0.78 + 0.03 * i)));
  });
  totals(root, m, 0.5, 0.64);
  put(r.one("pay"), eq(seg(m, 0.9, 0.95)));
};

export const TRACK: Record<"a" | "b" | "c", BeatVariant> = {
  a: { Card: () => <Scoreboard />, scene: sceneScore(false), width: 560, strike: 0.72 },
  b: { Card: Funnel, scene: sceneFunnel, width: 560, strike: 0.68 },
  c: { Card: () => <Scoreboard actions />, scene: sceneScore(true), width: 560, strike: 0.72 },
};
