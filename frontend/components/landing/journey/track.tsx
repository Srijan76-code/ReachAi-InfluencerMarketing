// Beat 4, Track and rebook. One calm card, three rows that never move, and a Creators | Analytics switch (owner, Dec 4):
//   Creators   each row says what the post brought (views, signups, what one signup cost) and the verdict,
//   Analytics  the same rows, the same pictures and names: only the right side changes to a short line that climbs day by day
//              (one shared scale, so the creator who brought most visibly climbs highest) and the running count.
// The totals live at the bottom and are always the roll-up of what is above them: the rows add up while they land;
// on Analytics they follow the day the lines have reached and end on the same numbers.
// Numbers add up: 19 + 14 + 11 = 44 signups, $270 + $150 + $560 = $980, $980 / 44 = $22.27.
import { TOMAS, JONAS, NIA, type Creator } from "./content";
import { eq, fmtN, put, refs, seg, setText, sine } from "./anim";
import { Photo, Pill, type BeatVariant, type Scene } from "./parts";
import "./track.css";

const ORDER: Creator[] = [TOMAS, JONAS, NIA]; // most signups first
const tone = (c: Creator) => (c.verdict === "Rebook" ? "good" : "bad");

// ---- the model of a running signup count, and the little line each row draws ----
const DAYS = 14;
const POST_DAY: Record<Creator["key"], number> = { jonas: 3, tomas: 4, nia: 6 }; // the day each post went live
const SW = 132, SH = 32, YMAX = 20; // the line's box
const dayX = (d: number) => 3 + ((d - 1) / (DAYS - 1)) * (SW - 6);
const valY = (v: number) => SH - 3 - (v / YMAX) * (SH - 6);
const rise = (x: number) => 1 - Math.exp(-x / 4); // signups come fast after a post, then flatten
/** a creator's running signups on day d (0 before the post, the final count on day 14) */
const running = (c: Creator, d: number) => (d <= POST_DAY[c.key] ? 0 : (c.signups * rise(d - POST_DAY[c.key])) / rise(DAYS - POST_DAY[c.key]));
/** a creator's price counts from the day their post is live */
const spentBy = (c: Creator, d: number) => c.paid * eq(seg(d, POST_DAY[c.key] - 0.3, POST_DAY[c.key] + 0.5));
/** the line of one creator up to day d */
function pathTo(c: Creator, d: number) {
  const p = POST_DAY[c.key];
  let s = `M${dayX(p).toFixed(1)} ${valY(0).toFixed(1)}`;
  for (let x = p + 0.25; x < d; x += 0.25) s += `L${dayX(x).toFixed(1)} ${valY(running(c, x)).toFixed(1)}`;
  return d <= p ? s : s + `L${dayX(d).toFixed(1)} ${valY(running(c, d)).toFixed(1)}`;
}

/** count the numbers of one row up: every [data-v] inside it, t 0..1 */
function countRow(row: HTMLElement, t: number) {
  row.querySelectorAll<HTMLElement>("[data-v]").forEach((e) => {
    const v = Number(e.dataset.v) * t;
    setText(e, e.dataset.f === "$" ? "$" + v.toFixed(2) : fmtN(v));
  });
}

const fade = (el: Element | undefined, o: number) => { if (el) (el as HTMLElement | SVGElement).style.opacity = o.toFixed(3); };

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
        </div>

        <div className="tk-rows">
          {ORDER.map((c) => (
            <div className="tk-row" data-r="row" key={c.key}>
              <Photo c={c} size={32} />
              <div className="tk-nm">
                <div className="tk-t">{c.name}</div>
                <div className="tk-s tk-stack">
                  <span data-r="sa"><span className="jn-mono" data-v={c.views}>0</span> views</span>
                  <span data-r="sb">Posted on day {POST_DAY[c.key]}</span>
                </div>
              </div>
              <div className="tk-rt tk-stack">
                <div className="tk-ga" data-r="ga">
                  <div className="tk-sg">
                    <div className="tk-t jn-mono" data-v={c.signups}>0</div>
                    <div className="tk-s"><span className="jn-mono" data-v={c.perSignup} data-f="$">$0.00</span> each</div>
                  </div>
                  <Pill tone={tone(c)} data-r="verdict">{c.verdict}</Pill>
                </div>
                <div className="tk-gb" data-r="gb">
                  <svg className="tk-spark" viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH} aria-hidden>
                    <line className="tk-base" x1={3} x2={SW - 3} y1={valY(0)} y2={valY(0)} />
                    <path className={`tk-ln ${c.key}`} data-r="ln" d="" />
                    <circle className={`tk-hd ${c.key}`} data-r="hd" cx={dayX(POST_DAY[c.key])} cy={valY(0)} r={3.5} />
                  </svg>
                  <div className="tk-t jn-mono tk-cnt" data-r="cnt">0</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="tk-tot" data-r="tot">
          <div className="tk-fig"><b className="jn-mono" data-r="t1">0</b><span data-r="t1l">signups</span></div>
          <div className="tk-fig"><b className="jn-mono" data-r="t3">$0</b><span>spent</span></div>
          <div className="tk-fig"><b className="jn-mono" data-r="t2">–</b><span>per signup</span></div>
        </div>
      </div>
    </div>
  );
}

// when things happen, as shares of the card's play (m): the card arrives, rows land one by one, a hold to read them,
// a quiet switch to Analytics, the lines climb, a hold on the finished view
const ROWS_AT = 0.06, ROW_STEP = 0.1;
const SWITCH = [0.58, 0.68] as const;
const DRAW = [0.7, 0.94] as const;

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

  // 2. the switch: the highlight slides to Analytics; in every row only the numbers give way to the line, the picture
  //    and the name stay where they are
  const sw = sine(seg(m, SWITCH[0], SWITCH[1]));
  r.one("segpill").style.transform = `translate3d(${(sw * 92).toFixed(1)}px,0,0)`;
  fade(r.one("s1"), 1 - 0.45 * sw);
  fade(r.one("s2"), 0.55 + 0.45 * sw);
  const gone = 1 - sine(seg(m, SWITCH[0], SWITCH[0] + 0.04)); // the creators numbers are fully gone before the lines start
  const here = sine(seg(m, SWITCH[0] + 0.04, SWITCH[0] + 0.1));
  r.all("sa").forEach((e) => fade(e, gone));
  r.all("ga").forEach((e) => fade(e, gone));
  r.all("sb").forEach((e) => fade(e, here));
  r.all("gb").forEach((e) => fade(e, here));

  // 3. analytics: a day sweeps from 2 to 14; every line and its head follow it, the count follows the line
  const day = 2 + (DAYS - 2) * sine(seg(m, DRAW[0], DRAW[1]));
  ORDER.forEach((c, i) => {
    const ln = r.all("ln")[i];
    const d = pathTo(c, day);
    if (ln.getAttribute("d") !== d) ln.setAttribute("d", d);
    const hd = r.all("hd")[i];
    fade(hd, eq(seg(day, POST_DAY[c.key] - 0.3, POST_DAY[c.key] + 0.1)));
    hd.setAttribute("cx", dayX(Math.max(day, POST_DAY[c.key])).toFixed(1));
    hd.setAttribute("cy", valY(running(c, day)).toFixed(1));
    setText(r.all("cnt")[i], fmtN(running(c, day)));
  });

  // 4. the totals: the rows' roll-up before the switch, the day's running figures after it
  const chart = m > SWITCH[0] + 0.04;
  if (chart) {
    signups = ORDER.reduce((n, c) => n + running(c, day), 0);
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
