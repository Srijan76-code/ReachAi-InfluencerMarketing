// Beat 1, Find: type the site and budget, get a ranked list with photos and tags, then share the shortlist with the team
// and watch them approve and comment. One layout, three layers (form, list, share) in the same grid cell, so the card is
// exactly as tall as its tallest layer and has no dead space.
import { CREATORS, SHARE, TEAM, TYPED } from "./content";
import { clamp, cursorPath, eq, fmtN, lerp, placeCursor, put, refs, ripple, seg, setLeftTop, setText, sine, typeInto, vis } from "./anim";
import { Check, Initials, Photo, Pill, Thumb, type BeatVariant, type Scene } from "./parts";

const LinkIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6.7 9.3a2.6 2.6 0 0 0 3.7 0l2.2-2.2a2.6 2.6 0 0 0-3.7-3.7l-.6.6M9.3 6.7a2.6 2.6 0 0 0-3.7 0L3.4 8.9a2.6 2.6 0 0 0 3.7 3.7l.6-.6" />
  </svg>
);

// who approved or commented on which creator: [creator index, team index, kind]
const VOTES: [number, number, "ok" | "ask"][] = [[0, 0, "ok"], [0, 1, "ok"], [1, 1, "ask"], [2, 0, "ok"]];
const VOTE_AT = [0.79, 0.82, 0.86, 0.9];

function FindCard() {
  return (
    <div className="jn-card">
      {/* A: the form */}
      <div className="jn-layer jn-spread" data-r="a">
        <div className="jn-t2m">New campaign</div>
        <div>
          <div className="jn-lbl">Your site</div>
          <div className="jn-field">
            <span className="jn-pre">https://</span>
            <span data-r="url" />
            <i className="jn-caret" data-r="c1" />
            <Pill tone="good" data-r="chip"><Check />Read your site</Pill>
          </div>
        </div>
        <div className="jn-prod" data-r="prod">
          <span className="jn-mono-logo">P</span>
          <div className="jn-prod-t">
            <div className="jn-t2m" data-r="pn" />
            <div className="jn-t3" data-r="pd" />
          </div>
          <Pill data-r="pp">{TYPED.price}</Pill>
        </div>
        <div>
          <div className="jn-lbl">Budget</div>
          <div className="jn-field">
            <span className="jn-pre">$</span>
            <span data-r="bud" />
            <i className="jn-caret" data-r="c2" />
          </div>
        </div>
        <div className="jn-btn" data-r="btn"><span className="t">Find creators</span><span className="jn-ripple" data-r="rip" /></div>
      </div>

      {/* B: the ranked list */}
      <div className="jn-layer" data-r="b">
        <div className="jn-hrow">
          <span className="jn-t2m"><span data-r="n1">31</span> creators kept, <span data-r="n2">347</span> checked</span>
          <span className="jn-t3">Fit</span>
        </div>
        <div className="jn-rows">
          {CREATORS.map((c) => (
            <div className="jn-crow" data-r="row" key={c.key}>
              <Photo c={c} size={44} />
              <div className="jn-cmain">
                <div className="jn-nm"><span className="jn-t2m">{c.name}</span>{c.tags.map((t) => <Pill key={t.label} tone={t.tone}>{t.label}</Pill>)}</div>
                <div className="jn-why">{c.why}</div>
                <div className="jn-meta">{c.meta}</div>
                <div className="jn-bar"><i /></div>
              </div>
              <div className="jn-sc jn-mono" data-r="sc">{c.fit}</div>
            </div>
          ))}
        </div>
        <div className="jn-fitnote jn-t3" data-r="note">Fit = how well their content and audience match your buyer, not how many followers they have.</div>
      </div>

      {/* C: the shortlist, shared */}
      <div className="jn-layer" data-r="c">
        <div className="jn-hrow">
          <span className="jn-t2m">Shared with your team</span>
          <span className="jn-linkchip" data-r="lk"><LinkIcon />{SHARE.link}</span>
        </div>
        <div className="jn-team" data-r="team">
          <span className="jn-avs">{TEAM.map((p) => <Initials key={p.key} text={p.initials} tone={p.tone} />)}</span>
          <span className="jn-t3">{TEAM[0].name} and {TEAM[1].name} are looking now</span>
        </div>
        <div className="jn-srows">
          {CREATORS.map((c, ci) => (
            <div className="jn-srow" data-r="srow" key={c.key}>
              <Photo c={c} size={32} />
              <span className="jn-t2m">{c.name}</span>
              <span className="jn-votes">
                {VOTES.filter((v) => v[0] === ci).map(([, ti, kind]) => (
                  <span className="jn-vote" data-r="vote" key={ti}>
                    <Initials text={TEAM[ti].initials} tone={TEAM[ti].tone} size={26} />
                    <span className={`jn-badge ${kind}`}>{kind === "ok" ? <Check size={8} w={2.4} /> : "?"}</span>
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
        <div className="jn-cmts">
          {SHARE.comments.map((c) => {
            const p = TEAM.find((t) => t.key === c.by) ?? TEAM[0];
            return (
              <div className="jn-cmt" data-r="cmt" key={c.by}>
                <Initials text={p.initials} tone={p.tone} size={26} />
                <div className="jn-bub"><span className="jn-dots" data-r="dots"><i /><i /><i /></span><span data-r="ct">{c.text}</span></div>
              </div>
            );
          })}
        </div>
        <div className="jn-decide" data-r="decide"><Thumb size={13} /><span className="jn-mono">2</span> approved<span className="sep" />{SHARE.decision}</div>
      </div>
    </div>
  );
}

const scene: Scene = (root, m, t) => {
  const r = refs(root);
  const wrap = r.one("wrap");
  const W = wrap.querySelector<HTMLElement>(".jn-card")?.offsetWidth ?? 500;
  const H = wrap.querySelector<HTMLElement>(".jn-card")?.offsetHeight ?? 400;
  const btn = r.one("btn");

  // A: form
  typeInto(r.one("url"), TYPED.url, seg(m, 0.02, 0.11));
  vis(r.one("c1"), m > 0.02 && m < 0.14);
  const chip = eq(seg(m, 0.12, 0.15));
  put(r.one("chip"), chip, 0, 0, lerp(0.9, 1, chip));
  const pr = eq(seg(m, 0.15, 0.2));
  put(r.one("prod"), pr, 0, 6 * (1 - pr), 1);
  typeInto(r.one("pn"), TYPED.product, seg(m, 0.15, 0.17));
  typeInto(r.one("pd"), TYPED.does, seg(m, 0.16, 0.21));
  put(r.one("pp"), eq(seg(m, 0.2, 0.23)), 0, 0, lerp(0.9, 1, eq(seg(m, 0.2, 0.23))));
  typeInto(r.one("bud"), TYPED.budget, seg(m, 0.245, 0.29));
  vis(r.one("c2"), m > 0.245 && m < 0.32);
  const aOut = sine(seg(m, 0.42, 0.48));
  put(r.one("a"), 1 - aOut, 0, -10 * aOut, 1);
  vis(r.one("a"), aOut < 1);
  const press = seg(m, 0.385, 0.405) * (1 - seg(m, 0.405, 0.43));
  btn.style.transform = `scale(${1 - 0.03 * press})`;
  // the hand clicks "Find creators"
  const cp = cursorPath(btn, wrap, eq(seg(m, 0.3, 0.385)), W + 30, H - 6);
  setLeftTop(r.one("rip"), cp.ex - 60 - cp.b.x, cp.ey - cp.b.y);
  ripple(r.one("rip"), seg(m, 0.395, 0.5));
  placeCursor(r.one("cur"), cp.x, cp.y, seg(m, 0.3, 0.33) * (1 - sine(seg(m, 0.45, 0.5))), 1 - 0.14 * press, t);

  // B: the list
  const bIn = sine(seg(m, 0.43, 0.49)), bOut = sine(seg(m, 0.66, 0.71));
  put(r.one("b"), bIn * (1 - bOut), 0, 10 * (1 - bIn) - 8 * bOut, 1);
  vis(r.one("b"), bIn > 0 && bOut < 1);
  const cnt = eq(seg(m, 0.47, 0.55));
  setText(r.one("n1"), fmtN(31 * cnt));
  setText(r.one("n2"), fmtN(347 * cnt));
  r.all("row").forEach((row, i) => {
    const a = 0.47 + 0.04 * i;
    const o = eq(seg(m, a, a + 0.04));
    put(row, o, 0, 10 * (1 - o), 1);
    const k = eq(seg(m, a + 0.02, a + 0.1));
    r.sub(row, ".jn-bar i").style.transform = `scaleX(${((CREATORS[i].fit / 100) * k).toFixed(4)})`;
    setText(r.all("sc")[i], Math.round(CREATORS[i].fit * k));
  });
  put(r.one("note"), eq(seg(m, 0.6, 0.64)));

  // C: shared with the team
  const cIn = sine(seg(m, 0.68, 0.73));
  put(r.one("c"), cIn, 0, 10 * (1 - cIn), 1);
  vis(r.one("c"), cIn > 0);
  put(r.one("lk"), eq(seg(m, 0.7, 0.74)), 0, 0, 1);
  put(r.one("team"), eq(seg(m, 0.73, 0.77)), 0, 0, 1);
  r.all("srow").forEach((row, i) => {
    const o = eq(seg(m, 0.74 + 0.02 * i, 0.78 + 0.02 * i));
    put(row, o, 0, 8 * (1 - o), 1);
  });
  r.all("vote").forEach((v, i) => {
    const o = eq(seg(m, VOTE_AT[i] ?? 0.9, (VOTE_AT[i] ?? 0.9) + 0.03));
    put(v, o, 0, 0, lerp(0.6, 1, o));
  });
  r.all("cmt").forEach((c, i) => {
    const a = 0.83 + 0.07 * i;
    put(c, eq(seg(m, a, a + 0.03)), 0, 6 * (1 - eq(seg(m, a, a + 0.03))), 1);
    const typing = m > a + 0.02 && m < a + 0.055;
    put(r.all("dots")[i], typing ? 1 : 0);
    put(r.all("ct")[i], eq(seg(m, a + 0.055, a + 0.075)));
    vis(r.all("ct")[i], m > a + 0.05);
  });
  const dec = eq(seg(m, 0.94, 0.98));
  put(r.one("decide"), dec, 0, 6 * (1 - dec), clamp(lerp(0.96, 1, dec)));
};

/** strike: where in the beat (0..1) the "No more" line is struck out, once the list has landed */
export const FIND: BeatVariant = { Card: FindCard, scene, width: 500, cursor: true, strike: 0.58 };
