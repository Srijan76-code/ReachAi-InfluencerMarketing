// Beat 4, Track and rebook. One calm card with a Creators | Analytics switch (owner, Dec 4):
//   Creators   three rows that say what each post brought, in words ("19 signups", "$14.21 per signup") and the verdict,
//   Analytics  one chart of ALL signups day by day (the total climbs in steps: a post goes live, signups jump, then it
//              flattens) with each creator's photo where their post went live, and under it one row per creator whose bar
//              fills as the days pass, so the founder sees who to rebook.
// The totals live at the bottom and are always the roll-up of what is above them: they add up while the rows land and
// then follow the day the chart has reached. Numbers add up: 19 + 14 + 11 = 44 signups, $270 + $150 + $560 = $980,
// $980 / 44 = $22.27. The daily numbers below are made up so that each creator's days sum to their signups.
import { useId } from "react";
import { TOMAS, JONAS, NIA, type Creator } from "./content";
import { eq, fmtN, put, refs, seg, setText, sine } from "./anim";
import { Photo, Pill, type BeatVariant, type Scene } from "./parts";
import "./track.css";

const ORDER: Creator[] = [TOMAS, JONAS, NIA]; // most signups first
const tone = (c: Creator) => (c.verdict === "Rebook" ? "good" : "bad");

// ---- the made-up days ----
const DAYS = 14;
const POST_DAY: Record<Creator["key"], number> = { jonas: 3, tomas: 4, nia: 6 }; // the day each post went live
/** signups per day, day 1 first; each row sums to that creator's signups */
const DAILY: Record<Creator["key"], number[]> = {
  tomas: [0, 0, 0, 3, 5, 3, 2, 2, 1, 1, 1, 0, 1, 0], // 19
  jonas: [0, 0, 2, 3, 2, 1, 1, 2, 0, 1, 1, 0, 0, 1], // 14
  nia: [0, 0, 0, 0, 0, 2, 3, 1, 1, 0, 2, 1, 0, 1], // 11
};

/** a monotone curve through the points (day 1..14): it never dips and never overshoots, so a flat stretch stays flat */
function curveOf(ys: number[]) {
  const n = ys.length;
  const d = ys.slice(1).map((y, i) => y - ys[i]);
  const m = ys.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x: number) => {
    const i = Math.min(n - 2, Math.max(0, Math.floor(x) - 1));
    const t = Math.min(1, Math.max(0, x - (i + 1)));
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * m[i + 1];
  };
}
const cumulative = (a: number[]) => a.reduce<number[]>((s, v) => [...s, (s[s.length - 1] ?? 0) + v], []);

const OWN = Object.fromEntries(ORDER.map((c) => [c.key, curveOf(cumulative(DAILY[c.key]))])) as Record<Creator["key"], (x: number) => number>;
/** all signups on day d: the three creators' curves added, so the chart and the rows always agree */
const TOTAL = (x: number) => ORDER.reduce((n, c) => n + OWN[c.key](Math.max(1, x)), 0);
const MAX_OWN = Math.max(...ORDER.map((c) => c.signups));

/** a creator's running signups on day d */
const running = (c: Creator, d: number) => OWN[c.key](Math.max(1, d));
/** a creator's price counts from the day their post is live */
const spentBy = (c: Creator, d: number) => c.paid * eq(seg(d, POST_DAY[c.key] - 0.3, POST_DAY[c.key] + 0.5));

// ---- the chart's box (unscaled px; the card is 480 wide and pads 32, so it is 414 wide) ----
const CW = 414, CH = 112;
const X0 = 30, X1 = 392; // day 1 and day 14 (room for the "Day 14" label to centre under its point)
const YT = 8, YB = 92, YMAX = 46; // top of the plot, the axis line, the value at the top
const xOf = (d: number) => X0 + ((d - 1) / (DAYS - 1)) * (X1 - X0);
const yOf = (v: number) => YB - (v / YMAX) * (YB - YT);
const LINE = (() => {
  let s = "";
  for (let d = 1; d <= DAYS + 1e-6; d += 0.1) s += `${s ? "L" : "M"}${xOf(d).toFixed(1)} ${yOf(TOTAL(d)).toFixed(1)}`;
  return s;
})();
const AREA = `${LINE}L${xOf(DAYS).toFixed(1)} ${YB}L${xOf(1).toFixed(1)} ${YB}Z`;

/** count the numbers of one row up: every [data-v] inside it, t 0..1 */
function countRow(row: HTMLElement, t: number) {
  row.querySelectorAll<HTMLElement>("[data-v]").forEach((e) => {
    const v = Number(e.dataset.v) * t;
    setText(e, e.dataset.f === "$" ? "$" + v.toFixed(2) : fmtN(v));
  });
}

const fade = (el: Element | undefined, o: number) => { if (el) (el as HTMLElement | SVGElement).style.opacity = o.toFixed(3); };

function Track() {
  const clip = `tk-clip-${useId().replace(/:/g, "")}`;
  const fill = `tk-fill-${useId().replace(/:/g, "")}`;
  return (
    <div className="jn-card">
      <div className="jn-layer tk">
        <div className="tk-bar" data-r="bar">
          <div className="tk-seg" role="tablist">
            <i className="tk-seg-pill" data-r="segpill" />
            <span data-r="s1" role="tab">Creators</span>
            <span data-r="s2" role="tab">Analytics</span>
          </div>
        </div>

        <div className="tk-mid">
          {/* Creators: what each post brought, said in words */}
          <div className="tk-cr" data-r="cr">
            {ORDER.map((c) => (
              <div className="tk-row" data-r="row" key={c.key}>
                <Photo c={c} size={40} />
                <div className="tk-nm">
                  <div className="tk-t">{c.name}</div>
                  <div className="tk-s"><span data-v={c.views}>0</span> views</div>
                </div>
                <div className="tk-st">
                  <div className="tk-t"><span className="tk-num" data-v={c.signups}>0</span> signups</div>
                  <div className="tk-s"><span data-v={c.perSignup} data-f="$">$0.00</span> per signup</div>
                </div>
                <Pill tone={tone(c)} data-r="verdict">{c.verdict}</Pill>
              </div>
            ))}
          </div>

          {/* Analytics: one chart of all signups, then one row per creator */}
          <div className="tk-an" data-r="an">
            <div className="tk-chart" data-r="chart">
              <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} aria-hidden>
                <defs>
                  <clipPath id={clip}><rect data-r="clip" x={0} y={0} width={X0} height={CH} /></clipPath>
                  <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#141413" stopOpacity="0.12" />
                    <stop offset="1" stopColor="#141413" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[20, 40].map((v) => (
                  <g key={v}>
                    <line className="tk-grid" x1={X0} x2={X1 + 12} y1={yOf(v)} y2={yOf(v)} />
                    <text className="tk-ax" x={0} y={yOf(v) + 4}>{v}</text>
                  </g>
                ))}
                <line className="tk-axis" x1={X0 - 8} x2={X1 + 12} y1={YB} y2={YB} />
                {[1, 7, 14].map((d) => (
                  <text className="tk-ax" key={d} x={xOf(d)} y={CH - 4} textAnchor="middle">Day {d}</text>
                ))}
                <g clipPath={`url(#${clip})`}>
                  <path d={AREA} fill={`url(#${fill})`} />
                  <path className="tk-total" d={LINE} />
                </g>
                <circle className="tk-head" data-r="head" cx={xOf(1)} cy={yOf(0)} r={4} />
              </svg>
              {ORDER.map((c) => (
                <span className="tk-mark" data-r="mark" key={c.key} style={{ left: xOf(POST_DAY[c.key]) - 10, top: yOf(TOTAL(POST_DAY[c.key])) - 10 }}>
                  <Photo c={c} size={20} />
                </span>
              ))}
            </div>
            <div className="tk-prog">
              {ORDER.map((c) => (
                <div className="tk-pr" data-r="pr" key={c.key}>
                  <Photo c={c} size={24} />
                  <span className="tk-t">{c.first}</span>
                  <span className="tk-trk"><i data-r="fill" /></span>
                  <span className="tk-t tk-cnt" data-r="cnt">0</span>
                  <Pill tone={tone(c)} data-r="vd">{c.verdict}</Pill>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="tk-tot" data-r="tot">
          <div className="tk-fig"><b data-r="t1">0</b><span data-r="t1l">signups</span></div>
          <div className="tk-fig"><b data-r="t3">$0</b><span>spent</span></div>
          <div className="tk-fig"><b data-r="t2">–</b><span>per signup</span></div>
        </div>
      </div>
    </div>
  );
}

// when things happen, as shares of the card's play (m): the card arrives, rows land one by one, a hold to read them,
// a quiet switch to Analytics, the chart's day sweeps along, the verdicts arrive, a hold on the finished view
const ROWS_AT = 0.06, ROW_STEP = 0.1;
const SWITCH = [0.58, 0.68] as const;
const DRAW = [0.7, 0.93] as const;
const VERDICT_AT = 0.93, VERDICT_STEP = 0.02;

const scene: Scene = (root, m) => {
  const r = refs(root);
  const arrive = eq(seg(m, 0, 0.06));
  put(r.one("bar"), arrive, 0, 6 * (1 - arrive), 1);

  // 1. creators: row by row; the totals add up the rows as they land
  let signups = 0, spent = 0;
  r.all("row").forEach((row, i) => {
    const c = ORDER[i];
    const a = ROWS_AT + ROW_STEP * i;
    const o = eq(seg(m, a, a + 0.06));
    put(row, o, 0, 8 * (1 - o), 1);
    const k = eq(seg(m, a + 0.02, a + 0.14));
    countRow(row, k);
    signups += c.signups * k;
    spent += c.paid * k;
    put(r.all("verdict")[i], eq(seg(m, a + 0.1, a + 0.16)));
  });

  // 2. the switch: the highlight slides to Analytics; the creators layer leaves first, then the analytics layer arrives
  const sw = sine(seg(m, SWITCH[0], SWITCH[1]));
  r.one("segpill").style.transform = `translate3d(${(sw * 92).toFixed(1)}px,0,0)`;
  fade(r.one("s1"), 1 - 0.45 * sw);
  fade(r.one("s2"), 0.55 + 0.45 * sw);
  const gone = 1 - sine(seg(m, SWITCH[0], SWITCH[0] + 0.04));
  const here = sine(seg(m, SWITCH[0] + 0.04, SWITCH[0] + 0.1));
  fade(r.one("cr"), gone);
  fade(r.one("an"), here);

  // 3. analytics: a day sweeps from 1 to 14; the line, the head, the bars and the counts all follow it
  const day = 1 + (DAYS - 1) * sine(seg(m, DRAW[0], DRAW[1]));
  r.one("clip").setAttribute("width", (xOf(day) + 0.5).toFixed(1));
  const head = r.one("head");
  head.setAttribute("cx", xOf(day).toFixed(1));
  head.setAttribute("cy", yOf(TOTAL(day)).toFixed(1));
  fade(head, eq(seg(m, DRAW[0] - 0.02, DRAW[0] + 0.02)));
  r.all("mark").forEach((el, i) => {
    const a = eq(seg(day, POST_DAY[ORDER[i].key] - 0.6, POST_DAY[ORDER[i].key] + 0.1));
    put(el, a, 0, 0, 0.8 + 0.2 * a);
  });
  ORDER.forEach((c, i) => {
    const v = running(c, day);
    r.all("fill")[i].style.width = `${((v / MAX_OWN) * 100).toFixed(2)}%`;
    setText(r.all("cnt")[i], fmtN(v));
    put(r.all("vd")[i], eq(seg(m, VERDICT_AT + VERDICT_STEP * i, VERDICT_AT + VERDICT_STEP * i + 0.04)));
  });

  // 4. the totals: the rows' roll-up before the switch, the day's running figures after it
  const chart = m > SWITCH[0] + 0.04;
  if (chart) {
    signups = TOTAL(day);
    spent = ORDER.reduce((n, c) => n + spentBy(c, day), 0);
  }
  const out = 1 - sine(seg(m, SWITCH[0] - 0.03, SWITCH[0] + 0.02));
  const back = sine(seg(m, SWITCH[0] + 0.05, DRAW[0]));
  put(r.one("tot"), arrive * (chart ? back : out), 0, 0, 1);
  setText(r.one("t1"), fmtN(signups));
  setText(r.one("t3"), "$" + fmtN(spent));
  setText(r.one("t2"), signups >= 1 ? "$" + (spent / signups).toFixed(2) : "–");
  setText(r.one("t1l"), !chart ? "signups" : day >= DAYS - 0.05 ? "signups in 14 days" : `signups by day ${Math.floor(day)}`);
};

export const TRACK: BeatVariant = { Card: Track, scene, width: 480 };
