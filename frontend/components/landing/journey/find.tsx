// Beat 1, Find: type the site and budget, get a ranked list with photos and tags, then share the shortlist with the team
// and watch them approve and comment. One layout, three layers (form, list, share) in the same grid cell, so the card is
// exactly as tall as its tallest layer and has no dead space.
import { CREATORS, SHARE, TEAM, TYPED } from "./content";
import { clamp, cursorPath, eq, fmtN, lerp, placeCursor, put, refs, ripple, seg, setLeftTop, setText, sine, typeInto, vis } from "./anim";
import { Check, Initials, Photo, Pill, Thumb, type BeatVariant, type Scene } from "./parts";
import "./find.css";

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
    <div className="jn-card fd">
      {/* A: the form */}
      <div className="jn-layer fd-a" data-r="a">
        <div className="fd-head"><span className="fd-title">New campaign</span></div>
        <div>
          <div className="jn-lbl">Your site</div>
          <div className="jn-field">
            <span className="jn-pre">https://</span>
            <span data-r="url" />
            <i className="jn-caret" data-r="c1" />
            <Pill tone="good" data-r="chip"><Check />Read your site</Pill>
          </div>
        </div>
        <div className="fd-slot">
          <div className="fd-hint" data-r="hint">We read your site and fill in the rest.</div>
          <div className="fd-prod" data-r="prod">
            <span className="fd-logo">P</span>
            <div className="fd-prod-t">
              <div className="fd-name" data-r="pn" />
              <div className="fd-small" data-r="pd" />
            </div>
            <Pill data-r="pp">{TYPED.price}</Pill>
          </div>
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
      <div className="jn-layer fd-b" data-r="b">
        <div className="fd-head">
          <span className="fd-title"><span className="jn-mono" data-r="n1">31</span> creators kept, <span className="jn-mono" data-r="n2">347</span> checked</span>
          <span className="fd-small">Best fit first</span>
        </div>
        <div className="fd-rows">
          {CREATORS.map((c) => (
            <div className="fd-crow" data-r="row" key={c.key}>
              <Photo c={c} size={48} />
              <div className="fd-cmain">
                <div className="fd-nm"><span className="fd-name">{c.name}</span>{c.tags.map((t) => <Pill key={t.label} tone={t.tone}>{t.label}</Pill>)}</div>
                <div className="fd-why">{c.why}</div>
                <div className="fd-small">{c.meta}</div>
                <div className="fd-bar"><i /></div>
              </div>
              <div className="fd-sc"><span className="jn-mono" data-r="sc">{c.fit}</span><span className="fd-small">Fit</span></div>
            </div>
          ))}
        </div>
        <div className="fd-small" data-r="note">Fit means their audience matches your buyer, not their follower count.</div>
      </div>

      {/* C: the shortlist, shared */}
      <div className="jn-layer fd-c" data-r="c">
        <div>
          <div className="fd-head">
            <span className="fd-title">Shared with your team</span>
            <span className="fd-link" data-r="lk"><LinkIcon />{SHARE.link}</span>
          </div>
          <div className="fd-team" data-r="team">
            <span className="fd-avs">{TEAM.map((p) => <Initials key={p.key} text={p.initials} tone={p.tone} size={28} />)}</span>
            <span className="fd-small">{TEAM[0].name} and {TEAM[1].name} are looking now</span>
          </div>
        </div>
        <div className="fd-srows">
          {CREATORS.map((c, ci) => (
            <div className="fd-srow" data-r="srow" key={c.key}>
              <Photo c={c} size={32} />
              <span className="fd-name">{c.name}</span>
              <span className="fd-votes">
                {VOTES.filter((v) => v[0] === ci).map(([, ti, kind]) => (
                  <span className="fd-vote" data-r="vote" key={ti}>
                    <Initials text={TEAM[ti].initials} tone={TEAM[ti].tone} size={28} />
                    <span className={`fd-badge ${kind}`}>{kind === "ok" ? <Check size={8} w={2.4} /> : "?"}</span>
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
        <div className="fd-cmts">
          {SHARE.comments.map((c) => {
            const p = TEAM.find((t) => t.key === c.by) ?? TEAM[0];
            return (
              <div className="fd-cmt" data-r="cmt" key={c.by}>
                <Initials text={p.initials} tone={p.tone} size={28} />
                <div className="fd-bub"><span className="fd-dots" data-r="dots"><i /><i /><i /></span><span data-r="ct">{c.text}</span></div>
              </div>
            );
          })}
        </div>
        <div className="fd-decide" data-r="decide"><Thumb size={14} /><span className="jn-mono">2</span> approved<span className="sep" />{SHARE.decision}</div>
      </div>
    </div>
  );
}

const scene: Scene = (root, m, t) => {
  const r = refs(root);
  const wrap = r.one("wrap");
  const W = wrap.querySelector<HTMLElement>(".jn-card")?.offsetWidth ?? 500;
  const H = wrap.querySelector<HTMLElement>(".jn-card")?.offsetHeight ?? 420;
  const btn = r.one("btn");

  // A: form
  typeInto(r.one("url"), TYPED.url, seg(m, 0.02, 0.11));
  vis(r.one("c1"), m > 0.02 && m < 0.14);
  put(r.one("hint"), 1 - eq(seg(m, 0.14, 0.18)));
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
    r.sub(row, ".fd-bar i").style.transform = `scaleX(${((CREATORS[i].fit / 100) * k).toFixed(4)})`;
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

export const FIND: BeatVariant = { Card: FindCard, scene, width: 540, cursor: true };
