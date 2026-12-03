// The markup of the journey: header, four beats (text + product card) and the closing line.
// Pure markup, no motion. Journey.tsx moves it (animated tree) or lays it out as a list (phones, reduced motion);
// scenes.ts drives the card contents from a local progress `m`.
// Contract: every animated piece has data-r="<name>" (unique inside its beat), found with root.querySelector.
import type { ReactNode } from "react";
import { BEATS, JOURNEY } from "./content";

const Check = ({ size = 12, w = 1.8 }: { size?: number; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2.5 6.3l2.4 2.4 4.6-5" />
  </svg>
);

const Hand = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden>
    <path
      d="M9 2.8a1.6 1.6 0 0 1 3.2 0v6.5l.5-.1a1.6 1.6 0 0 1 1.9 1.1 1.6 1.6 0 0 1 2.2.2 1.6 1.6 0 0 1 1.9 1l.2.1a1.7 1.7 0 0 1 1.4 1.7v3.2c0 3-2.1 5.5-5 5.5h-2.2c-1.6 0-3.1-.8-4-2.1l-3.7-5.3a1.5 1.5 0 0 1 2.3-1.9L9 13.3z"
      fill="#fff"
      stroke="#141413"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path d="M12.7 12.2v3.4M15.4 11.8v3.8" stroke="#141413" strokeWidth="1" strokeLinecap="round" opacity=".55" />
  </svg>
);

const Thumb = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
  </svg>
);

/** the copy block of one beat: number + name, headline, one sentence, struck-through "No more" */
function Copy({ i }: { i: number }) {
  const b = BEATS[i];
  return (
    <div className="jn-copy" data-r="copy">
      <div className="jn-eyebrow" data-r="eb">
        <b>{b.n}</b> {b.name}
      </div>
      <div className="jn-mask">
        <h3 data-r="h">{b.headline}</h3>
      </div>
      <p className="jn-body" data-r="bd">{b.text}</p>
      <p className="jn-nomore jn-hand" data-r="nm">
        {JOURNEY.noMore}{" "}
        <span className="jn-st">
          {b.no}
          <i data-r="stl" />
        </span>
      </p>
    </div>
  );
}

const Cursor = () => (
  <div className="jn-cursor" data-r="cur" aria-hidden>
    <Hand />
  </div>
);

function Beat1() {
  return (
    <div className="jn-card" style={{ ["--h" as string]: "448px" }}>
      <div className="jn-layer" data-r="a" style={{ justifyContent: "center" }}>
        <div className="jn-t2m" style={{ marginBottom: 16 }}>New campaign</div>
        <div className="jn-lbl">Your site</div>
        <div className="jn-field">
          <span data-r="url" />
          <i className="jn-caret" data-r="c1" />
          <span className="jn-pill good" data-r="chip"><Check />Read your site</span>
        </div>
        <div className="jn-ro" style={{ marginTop: 12 }}>
          <div className="jn-row"><span className="jn-t3">What it does</span><span data-r="l1" /></div>
          <div className="jn-row"><span className="jn-t3">Price</span><span data-r="l2" /></div>
        </div>
        <div className="jn-lbl" style={{ marginTop: 12 }}>Budget</div>
        <div className="jn-field"><span data-r="bud" /><i className="jn-caret" data-r="c2" /></div>
        <div className="jn-btn" style={{ marginTop: 16 }} data-r="btn"><span className="t">Find creators</span><span className="jn-ripple" data-r="rip" /></div>
      </div>
      <div className="jn-layer" data-r="b" style={{ opacity: 0 }}>
        <div className="jn-hrow"><span className="jn-t2m"><span data-r="n1">31</span> creators kept, <span data-r="n2">347</span> checked</span><span className="jn-t3">Fit</span></div>
        <div className="jn-rows">
          <div className="jn-crow" data-r="row"><div className="jn-av c1">TR</div><div><div className="jn-nm"><span className="jn-t2m">Tomás Reyes</span><span className="jn-pill good">Strong buy</span></div><div className="jn-why">Makes videos for developers who build SaaS</div><div className="jn-bar"><i /></div></div><div className="jn-sc jn-mono" data-r="sc">91</div></div>
          <div className="jn-crow" data-r="row"><div className="jn-av c2">NO</div><div><div className="jn-nm"><span className="jn-t2m">Nia Okafor</span></div><div className="jn-why">Reviews tools for solo founders and indie makers</div><div className="jn-bar"><i /></div></div><div className="jn-sc jn-mono" data-r="sc">86</div></div>
          <div className="jn-crow" data-r="row"><div className="jn-av c3">JB</div><div><div className="jn-nm"><span className="jn-t2m">Jonas Brandt</span></div><div className="jn-why">Builds in public and shares weekly SaaS numbers</div><div className="jn-bar"><i /></div></div><div className="jn-sc jn-mono" data-r="sc">82</div></div>
        </div>
        <div className="jn-fitnote jn-t3" data-r="note">Fit = how well their content and audience match your buyer, not how many followers they have.</div>
        <div className="jn-strip" data-r="strip">
          <div className="jn-r1">
            <div className="jn-avs"><div className="jn-av s c1" data-r="av1">MK</div><div className="jn-av s c2" data-r="av2">LS</div></div>
            <span className="jn-t3" style={{ color: "var(--jn-ink)" }}>Share with your team</span>
            <span className="jn-thumb" data-r="thumb"><Thumb /><span className="jn-mono" data-r="th">0</span></span>
          </div>
          <div className="jn-bubble jn-t3" data-r="bub"><div className="jn-av c1" style={{ fontSize: 12 }}>MK</div><span style={{ color: "var(--jn-ink)" }}>Start with Tomás</span></div>
        </div>
      </div>
    </div>
  );
}

function Beat2() {
  const chans: [string, string, boolean][] = [["Email", "Sent from your Gmail", true], ["Instagram", "You send it", false], ["X", "You send it", false], ["LinkedIn", "You send it", false]];
  return (
    <div className="jn-card" style={{ ["--h" as string]: "360px" }}>
      <div className="jn-layer">
        <div className="jn-price"><span>About</span><b className="jn-mono" data-r="p">$250</b><span>for one video</span></div>
        <div className="jn-t3" data-r="cap">What to pay, worked out from their real views. An estimate.</div>
        <div className="jn-draft">
          <div className="jn-t3">Draft for Tomás Reyes</div>
          <div className="jn-lines">
            <div><span data-r="l1" /><i className="jn-caret" data-r="c1" /></div>
            <div><span data-r="l2" /><i className="jn-caret" data-r="c2" /></div>
          </div>
        </div>
        <div className="jn-chans">
          {chans.map(([n, s, go]) => (
            <div className="jn-chan" data-r="chan" key={n}>
              <div className="jn-ch">{n}<div className="on">{n}</div></div>
              <div className={`jn-stat${go ? " go" : ""}`}>{s}</div>
            </div>
          ))}
        </div>
        <div className="jn-fu" data-r="fu">
          <div className="l">
            <svg className="clk" viewBox="0 0 20 20" fill="none" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <circle cx="10" cy="10" r="8" />
              <g data-r="hand" style={{ transformOrigin: "10px 10px" }}><path d="M10 10V5" /></g>
            </svg>
            <span>Follow-up in 4 days</span>
          </div>
          <div className="jn-tog"><span>Autopilot on</span><span className="tr"><span className="fill" data-r="fill" /><span className="kn" data-r="kn" /></span></div>
        </div>
      </div>
    </div>
  );
}

function Beat3() {
  return (
    <div className="jn-card" style={{ ["--h" as string]: "360px" }}>
      <div className="jn-layer">
        <div className="jn-hrow"><span className="jn-t2m">Tomás Reyes</span><span className="jn-pill good tag" data-r="tag">Capped at your limit</span></div>
        <div className="jn-thread">
          <div className="jn-msg" data-r="m1"><span className="jn-t3">Tomás</span><b className="jn-mono">$320</b></div>
          <div className="jn-msg me" data-r="m2"><span className="jn-t3">Your agent</span><b>Could we do $240?</b></div>
          <div className="jn-msg" data-r="m3"><span className="jn-t3">Tomás</span><b className="jn-mono">$270</b></div>
        </div>
        <div className="jn-btn agree" data-r="btn">
          <span className="bg2" data-r="bg" />
          <span className="t" data-r="t1">Agree $270</span>
          <span className="t" data-r="t2" style={{ opacity: 0 }}><Check size={16} w={2} />Agreed</span>
          <span className="jn-ripple" data-r="rip" />
        </div>
        <div className="jn-dock">
          <div data-r="d1"><div className="jn-lbl">Tracking link</div><div className="chip">pingboard.dev/r/tomas</div></div>
          <div data-r="d2"><div className="jn-lbl">Promo code</div><div className="chip jn-mono">TOMAS10</div></div>
        </div>
      </div>
    </div>
  );
}

const ROWS: [string, number, number, number, number, string, "good" | "bad"][] = [
  ["Jonas", 21400, 612, 14, 10.71, "Rebook", "good"],
  ["Tomás", 18900, 704, 19, 14.21, "Rebook", "good"],
  ["Nia", 41300, 530, 11, 50.91, "Skip next time", "bad"],
];

function Beat4() {
  return (
    <div className="jn-card" style={{ ["--h" as string]: "400px" }}>
      <div className="jn-layer">
        <div className="jn-t3">Signups in the first 14 days, from YouTube posts</div>
        <svg className="jn-chart" viewBox="0 0 412 96" aria-hidden>
          <line x1="0" y1="88.5" x2="344" y2="88.5" stroke="rgba(20,20,19,.12)" />
          <path data-r="s0" pathLength={1} fill="none" stroke="#6b6b6b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset="1" d="" />
          <path data-r="s1" pathLength={1} fill="none" stroke="#2f7d57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset="1" d="" />
          <path data-r="s2" pathLength={1} fill="none" stroke="#141413" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset="1" d="" />
          <g fontFamily="Satoshi, sans-serif" fontSize="12">
            <text data-r="lab" x="352" y="14" fill="#141413" fontWeight="500" opacity="0">Tomás</text>
            <text data-r="lab" x="352" y="36" fill="#2f7d57" fontWeight="500" opacity="0">Jonas</text>
            <text data-r="lab" x="352" y="52" fill="#6b6b6b" fontWeight="500" opacity="0">Nia</text>
          </g>
        </svg>
        <div className="jn-thead jn-t3" data-r="thead"><span>Creator</span><span>Views</span><span>Clicks</span><span>Signups</span><span>Cost each</span><span /></div>
        <div>
          {ROWS.map(([n, v, c, s, e, verdict, tone]) => (
            <div className="jn-trow" data-r="trow" key={n}>
              <span className="nm">{n}</span>
              <span className="jn-mono" data-v={v} data-f="n">0</span>
              <span className="jn-mono" data-v={c} data-f="n">0</span>
              <span className="jn-mono" data-v={s} data-f="n">0</span>
              <span className="jn-mono" data-v={e} data-f="$">$0.00</span>
              <span className="v"><span className={`jn-pill ${tone}`} data-r="verdict">{verdict}</span></span>
            </div>
          ))}
        </div>
        <div className="jn-totals" data-r="tot">
          <div className="g"><b className="jn-mono" data-r="t1">0</b><span className="jn-t3">signups</span></div>
          <div className="g"><b className="jn-mono" data-r="t2">$0.00</b><span className="jn-t3">each</span></div>
        </div>
        <div className="jn-pay jn-t3" data-r="pay">
          <svg viewBox="0 0 16 16" fill="none" stroke="#2f7d57" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="8" cy="8" r="6.5" /><path d="M5.2 8.2l2 2 3.6-4" /></svg>
          <span>Payments: you record them, one click. We never move money.</span>
        </div>
      </div>
    </div>
  );
}

const CARDS: (() => ReactNode)[] = [Beat1, Beat2, Beat3, Beat4];

/** one beat: big faint number, copy, card (+ hand cursor on the beats that click) */
export function BeatBlock({ i }: { i: number }) {
  const Card = CARDS[i];
  return (
    <section className="jn-beat" data-beat={i} aria-label={BEATS[i].name}>
      <div className="jn-num" data-r="num" aria-hidden>{BEATS[i].n}</div>
      <Copy i={i} />
      <div className="jn-cardwrap" data-r="wrap">
        <Card />
        {(i === 0 || i === 2) && <Cursor />}
      </div>
    </section>
  );
}

export const Closing = ({ cta }: { cta: ReactNode }) => (
  <div className="jn-closing" data-r="closing">
    <h2 data-r="cl1">{JOURNEY.end}</h2>
    <div className="btns" data-r="cl2">{cta}</div>
  </div>
);

export const Header = ({ id }: { id?: string }) => (
  <div className="jn-hdr" data-r="hdr">
    <div className="jn-eyebrow">{JOURNEY.label}</div>
    <h2 id={id}>{JOURNEY.title}</h2>
    <div className="jn-hand">{JOURNEY.note}</div>
  </div>
);
