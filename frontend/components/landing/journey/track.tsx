// Beat 4, Track and rebook. Two views of one card behind a Creators | Analytics switch (owner, Dec 4):
//   Creators   one row per creator (views, signups, cost of a signup, verdict) that lands row by row,
//   Analytics  signups over 14 days, one running line per creator with a marker on the day its post went live.
// The totals sit at the bottom and are always the roll-up of what is above them: while the rows land they add up the rows;
// on the Analytics view they follow the day the chart has reached (spent grows as each post goes live, signups as the
// lines climb) and end on the same numbers.
// Numbers add up: 19 + 14 + 11 = 44 signups, $270 + $150 + $560 = $980, $980 / 44 = $22.27.
import { TOMAS, JONAS, NIA, type Creator } from "./content";
import { eq, fmtN, put, refs, seg, setText, sine, vis } from "./anim";
import { Photo, Pill, type BeatVariant, type Scene } from "./parts";
import "./track.css";

const ORDER: Creator[] = [TOMAS, JONAS, NIA]; // most signups first
const tone = (c: Creator) => (c.verdict === "Rebook" ? "good" : "bad");

// ---- the analytics view: geometry and the model of a running signup count ----
const DAYS = 14;
const POST_DAY: Record<Creator["key"], number> = { jonas: 3, tomas: 4, nia: 6 }; // the day each post went live
const W = 524, H = 216, X0 = 30, X1 = 440, Y0 = 8, Y1 = 192, YMAX = 20;
const LINE_CLASS: Record<Creator["key"], string> = { tomas: "t", jonas: "j", nia: "n" };
const dayX = (d: number) => X0 + ((d - 1) / (DAYS - 1)) * (X1 - X0);
const valY = (v: number) => Y1 - (v / YMAX) * (Y1 - Y0);
const rise = (x: number) => 1 - Math.exp(-x / 4); // signups come fast after a post, then flatten
/** a creator's running signups on day d (0 before the post, the final count on day 14) */
const running = (c: Creator, d: number) => (d <= POST_DAY[c.key] ? 0 : (c.signups * rise(d - POST_DAY[c.key])) / rise(DAYS - POST_DAY[c.key]));
/** the SVG path of a creator's line up to day d */
function pathTo(c: Creator, d: number) {
  const p = POST_DAY[c.key];
  if (d <= p) return "";
  let s = `M${dayX(p).toFixed(1)} ${valY(0).toFixed(1)}`;
  for (let x = p + 0.25; x < d; x += 0.25) s += `L${dayX(x).toFixed(1)} ${valY(running(c, x)).toFixed(1)}`;
  return s + `L${dayX(d).toFixed(1)} ${valY(running(c, d)).toFixed(1)}`;
}

/** count the numbers of one row up: every [data-v] inside it, t 0..1 */
function countRow(row: HTMLElement, t: number) {
  row.querySelectorAll<HTMLElement>("[data-v]").forEach((e) => {
    const v = Number(e.dataset.v) * t;
    setText(e, e.dataset.f === "$" ? "$" + v.toFixed(2) : fmtN(v));
  });
}

/** the highlight: good rows tint green, the skipped row dims */
const highlight = (row: HTMLElement, h: number) => row.style.setProperty("--hi", h.toFixed(3));
const fade = (el: Element | undefined, o: number) => { if (el) (el as HTMLElement | SVGElement).style.opacity = o.toFixed(3); };

function Chart() {
  return (
    <svg className="tk-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Signups over 14 days for each creator: Tomás 19, Jonas 14, Nia 11">
      {[0, 10, 20].map((v) => (
        <g key={v}>
          <line className="tk-grid" x1={X0} x2={X1 + 8} y1={valY(v)} y2={valY(v)} />
          <text className="tk-ax" x={X0 - 10} y={valY(v) + 4} textAnchor="end">{v}</text>
        </g>
      ))}
      {[1, 4, 7, 10, 14].map((d) => (
        <text className="tk-ax" key={d} x={dayX(d)} y={H - 6} textAnchor="middle">Day {d}</text>
      ))}
      {[...ORDER].reverse().map((c) => (
        <path className={`tk-ln ${LINE_CLASS[c.key]}`} data-r="ln" data-k={c.key} key={c.key} d="" />
      ))}
      {ORDER.map((c) => (
        <g key={c.key}>
          <circle className={`tk-mk ${LINE_CLASS[c.key]}`} data-r="mk" cx={dayX(POST_DAY[c.key])} cy={valY(0)} r={4.5} />
          <circle className={`tk-end ${LINE_CLASS[c.key]}`} data-r="end" cx={dayX(DAYS)} cy={valY(c.signups)} r={5} />
          <text className="tk-lab" data-r="lab" x={dayX(DAYS) + 14} y={valY(c.signups) + 4.5}>
            {c.first}<tspan className="tk-labn" dx="6">{c.signups}</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}

function Track() {
  return (
    <div className="jn-card">
      <div className="jn-layer tk">
        <div className="tk-bar" data-r="bar">
          <div className="tk-seg" role="tablist">
            <i className="tk-seg-pill" data-r="segpill" />
            <span data-r="s1" role="tab">Creators</span>
            <span data-r="s2" role="tab">Analytics</span>
          </div>
          <span className="jn-t3">Posts counted daily</span>
        </div>

        <div className="tk-stage">
          <div className="tk-view" data-r="v1">
            <div className="tk-head jn-t3" data-r="head">
              <span className="h-cr">Creator</span>
              <span className="h-r">Views</span>
              <span className="h-r">Signups</span>
              <span className="h-r">Per signup</span>
              <span className="h-r">Status</span>
            </div>
            <div className="tk-rows">
              {ORDER.map((c) => (
                <div className="tk-row" data-r="row" data-tone={tone(c)} key={c.key}>
                  <div className="tk-who">
                    <Photo c={c} size={40} />
                    <div className="tk-nm">
                      <div className="jn-t2m">{c.name}</div>
                      <div className="jn-t3 tk-sub">{c.meta.split(" · ")[1]}</div>
                    </div>
                  </div>
                  <div className="jn-mono tk-n" data-v={c.views}>0</div>
                  <div className="jn-mono tk-n k" data-v={c.signups}>0</div>
                  <div className="jn-mono tk-n k" data-v={c.perSignup} data-f="$">$0.00</div>
                  <div className="tk-st"><Pill tone={tone(c)} data-r="verdict">{c.verdict}</Pill></div>
                </div>
              ))}
            </div>
          </div>

          <div className="tk-view tk-an" data-r="v2">
            <div className="tk-ct jn-t3">
              <span>Signups, running total</span>
              <span className="tk-lg"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><circle cx="6" cy="6" r="4" /></svg>Post goes live</span>
            </div>
            <Chart />
          </div>
        </div>

        <div className="tk-tot" data-r="tot">
          <div className="tk-fig" data-r="fig"><b className="jn-mono" data-r="t1">0</b><span className="jn-t3">signups in 14 days</span></div>
          <div className="tk-fig" data-r="fig"><b className="jn-mono" data-r="t3">$0</b><span className="jn-t3">spent</span></div>
          <div className="tk-fig" data-r="fig"><b className="jn-mono" data-r="t2">$0.00</b><span className="jn-t3">per signup</span></div>
        </div>
      </div>
    </div>
  );
}

// when things happen, as shares of the card's play (m): rows land, the verdict lands, the switch, then the lines draw
const SWITCH = [0.56, 0.66] as const;
const DRAW = [0.7, 0.98] as const;

const scene: Scene = (root, m) => {
  const r = refs(root);
  put(r.one("bar"), eq(seg(m, 0, 0.05)));
  put(r.one("tot"), eq(seg(m, 0.04, 0.1)), 0, 6 * (1 - eq(seg(m, 0.04, 0.1))), 1);
  put(r.one("head"), eq(seg(m, 0.04, 0.09)));

  // 1. creators: row by row; the bottom totals add up the rows as they land
  let signups = 0, spent = 0;
  r.all("row").forEach((row, i) => {
    const c = ORDER[i];
    const a = 0.08 + 0.1 * i;
    const o = eq(seg(m, a, a + 0.05));
    put(row, o, 0, 8 * (1 - o), 1);
    const k = eq(seg(m, a + 0.02, a + 0.16));
    countRow(row, k);
    signups += c.signups * k;
    spent += c.paid * k;
    put(r.all("verdict")[i], eq(seg(m, 0.4 + 0.03 * i, 0.46 + 0.03 * i)));
    highlight(row, sine(seg(m, 0.44 + 0.03 * i, 0.52 + 0.03 * i)));
  });

  // 2. the switch: the highlight slides to Analytics, the table lifts away and the chart rises in
  const sw = sine(seg(m, SWITCH[0], SWITCH[1]));
  r.one("segpill").style.transform = `translate3d(${(sw * 96).toFixed(1)}px,0,0)`;
  fade(r.one("s1"), 1 - 0.5 * sw);
  fade(r.one("s2"), 0.5 + 0.5 * sw);
  const o1 = 1 - eq(seg(m, SWITCH[0], SWITCH[0] + 0.07));
  const o2 = eq(seg(m, SWITCH[0] + 0.04, SWITCH[1] + 0.04));
  put(r.one("v1"), o1, 0, -8 * (1 - o1), 1);
  put(r.one("v2"), o2, 0, 8 * (1 - o2), 1);
  vis(r.one("v1"), o1 > 0.001);
  vis(r.one("v2"), o2 > 0.001);

  // 3. analytics: a day cursor sweeps from day 1 to day 14; every line, marker and total follows it
  const day = 1 + (DAYS - 1) * sine(seg(m, DRAW[0], DRAW[1]));
  const done = seg(m, DRAW[1] - 0.04, DRAW[1]);
  ORDER.forEach((c, i) => {
    const post = POST_DAY[c.key];
    const ln = r.all("ln").find((e) => e.dataset.k === c.key)!;
    const d = pathTo(c, day);
    if (ln.getAttribute("d") !== d) ln.setAttribute("d", d);
    fade(r.all("mk")[i], eq(seg(day, post - 0.4, post + 0.1)));
    fade(r.all("end")[i], eq(seg(done, 0, 1)));
    fade(r.all("lab")[i], eq(seg(done, 0.2, 1)));
  });

  // 4. the totals: the rows' roll-up before the switch, the day's running figures after it
  const chart = m > SWITCH[0] + 0.03;
  if (chart) {
    signups = ORDER.reduce((n, c) => n + running(c, day), 0);
    spent = ORDER.reduce((n, c) => n + c.paid * eq(seg(day, POST_DAY[c.key] - 0.3, POST_DAY[c.key] + 0.5)), 0);
  }
  const figs = chart ? eq(seg(m, SWITCH[0] + 0.05, SWITCH[1] + 0.04)) : 1 - eq(seg(m, SWITCH[0] - 0.05, SWITCH[0] + 0.03));
  r.all("fig").forEach((f) => fade(f, figs));
  setText(r.one("t1"), fmtN(signups));
  setText(r.one("t3"), "$" + fmtN(spent));
  setText(r.one("t2"), "$" + (signups >= 0.5 ? spent / signups : 0).toFixed(2));
};

export const TRACK: BeatVariant = { Card: Track, scene, width: 620 };
