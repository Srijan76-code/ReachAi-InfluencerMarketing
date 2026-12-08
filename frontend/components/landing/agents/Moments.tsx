// The product moment of each step. Each one is its own small, designed animation (not a typed text box), drawn by the scroll clock:
//   0 Connect  two app tiles; the sign-in code rolls into eight key caps; a line draws from your AI to ReachAI with a light at its head;
//              ReachAI powers on with one ring; a "Connected" pill lands on the line
//   1 Any AI   a switcher slides from app to app while the panel under it (your campaign, your drafts) stays exactly the same
//   2 Ask      your sentence types; "Start search, 1 credit" is pressed, becomes "Searching YouTube" with a progress line; three creators
//              fan out from behind it with their fair prices counting up; it settles on "3 drafts saved. Nothing sent."
//   3 Approve  a night clock; three notifications arrive, each pushing the older ones down while the clock rolls on; at 07:30 the moon
//              turns into a sun and "3 drafts need your OK" comes up
// The markup is the FINISHED state (the phone stack shows it as is); animateMoment(k, root, f) draws any frame for progress f (0 to 1).
// Only transform, opacity and colour change. Every value is a pure function of f, so it runs backwards.
import { Moon, Sparkles, Sun } from "lucide-react";
import { clamp, seg, typeInto } from "../journey/anim";
import { MOMENT } from "./content";
import { osmo, out, sm } from "./ease";
import { Tick } from "./icons";

const Avatar = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" width={24} height={24} />
);

// geometry shared by the markup and the animation
const LINE_W = 220;                               // the connection line between the two tiles (m0)
const SEG_W = (340 - 6) / 5;                      // one app in the switcher (m1)
const ROLL = 18;                                  // one line of a rolling label (m1, m3)
const SLOT = 50;                                  // one notification plus its gap (m3)

export function Moment({ k }: { k: number }) {
  if (k === 0) {
    const m = MOMENT.connect;
    return (
      <div className="axm m0" data-m>
        <div className="tile a" data-tile><Sparkles size={20} strokeWidth={1.5} aria-hidden /></div>
        <div className="tile b" data-tile><span className="fill" data-fill /><span className="ring" data-ring /><span className="mark" data-mark>R<sup>°</sup></span></div>
        <p className="cap a">{m.a}</p>
        <p className="cap b">{m.b}</p>
        <div className="wire"><span className="lit" data-lit /><span className="dot" data-dot /></div>
        <p className="pill" data-pill><Tick />{m.done}</p>
        <p className="lbl" data-lbl>{m.codeLabel}</p>
        <div className="keys">
          {m.code.split("").map((ch, i) =>
            ch === "-"
              ? <span key={i} className="dash">–</span>
              : <span key={i} className="key" data-key><span className="ch" data-ch>{ch}</span></span>,
          )}
        </div>
      </div>
    );
  }
  if (k === 1) {
    const m = MOMENT.any;
    return (
      <div className="axm m1" data-m>
        <div className="switch">
          <span className="hl" data-hl />
          <ul>{m.apps.map((a) => <li key={a} data-app>{a}</li>)}</ul>
        </div>
        <div className="panel">
          <span className="sheen" data-sheen />
          <p className="in"><span className="sync" data-sync />{m.open}&nbsp;<span className="roll"><span className="stack" data-roll>{m.apps.map((a) => <span key={a}>{a}</span>)}</span></span></p>
          {m.rows.map((r) => <p key={r.k} className="r"><span>{r.k}</span><span className="v">{r.v}</span></p>)}
        </div>
      </div>
    );
  }
  if (k === 2) {
    const m = MOMENT.ask;
    return (
      <div className="axm m2" data-m>
        <p className="you" data-you data-text={m.you}>{m.you}</p>
        <div className="btn" data-btn>
          <span className="st s1" data-st><span>{m.start}</span><span className="q">{m.cost}</span></span>
          <span className="st s2" data-st><span>{m.busy}</span></span>
          <span className="st s3" data-st><Tick /><span>{m.done}</span></span>
          <span className="bar" data-bar />
        </div>
        <ul className="people">
          {m.creators.map((c) => (
            <li key={c.name} data-row>
              <Avatar src={c.img} />
              <span className="nm">{c.name}</span>
              <span className="pr" data-fair={c.fair}>${c.fair}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const m = MOMENT.approve;
  const last = m.times.length - 1;
  return (
    <div className="axm m3" data-m>
      <p className="hd">
        <span className="ic"><Moon size={14} strokeWidth={1.75} data-moon style={{ opacity: 0 }} aria-hidden /><Sun size={14} strokeWidth={1.75} data-sun aria-hidden /></span>
        <span>{m.head}</span>
        <span className="roll"><span className="stack" data-clock style={{ transform: `translateY(${-last * ROLL}px)` }}>{m.times.map((t) => <span key={t}>{t}</span>)}</span></span>
      </p>
      <div className="feed">
        {m.rows.map((r, i) => (
          <div key={r.name} className="note" data-note style={{ transform: `translateY(${(m.rows.length - 1 - i) * SLOT}px)` }}>
            <Avatar src={r.img} />
            <span className="nm">{r.name}</span>
            <span className="wh">{r.what}</span>
            <span className="tm">{m.times[i + 1]}</span>
          </div>
        ))}
      </div>
      <p className="ok" data-ok><span className="n">{m.rows.length}</span>{m.status}</p>
    </div>
  );
}

// ---------------- the animation ----------------

type El = HTMLElement;
const q = (r: El, s: string) => r.querySelector<El>(s)!;
const qa = (r: El, s: string) => Array.from(r.querySelectorAll<El>(s));
const put = (e: El | SVGElement, o: number, tf = "none") => { (e as El).style.opacity = o.toFixed(3); (e as El).style.transform = tf; };
const DIMC = [241, 238, 230], DARK = [10, 10, 10];
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",")})`;
const tick = (root: El, t: number) => {
  const p = root.querySelector<SVGPathElement>("[data-tk]");
  if (p) p.style.strokeDashoffset = clamp(1 - t).toFixed(3);
};

type Cache = Record<string, El[]>;
const cache = new WeakMap<El, Cache>();
function refs(root: El, k: number): Cache {
  let c = cache.get(root);
  if (c) return c;
  if (k === 0) c = { tile: qa(root, "[data-tile]"), key: qa(root, "[data-key]"), ch: qa(root, "[data-ch]"), x: [q(root, "[data-fill]"), q(root, "[data-ring]"), q(root, "[data-mark]"), q(root, "[data-lit]"), q(root, "[data-dot]"), q(root, "[data-pill]"), q(root, "[data-lbl]")] };
  else if (k === 1) c = { app: qa(root, "[data-app]"), x: [q(root, "[data-hl]"), q(root, "[data-roll]"), q(root, "[data-sheen]"), q(root, "[data-sync]")] };
  else if (k === 2) c = { st: qa(root, "[data-st]"), row: qa(root, "[data-row]"), pr: qa(root, "[data-fair]"), x: [q(root, "[data-you]"), q(root, "[data-btn]"), q(root, "[data-bar]")] };
  else c = { note: qa(root, "[data-note]"), x: [q(root, "[data-clock]"), q(root, "[data-moon]"), q(root, "[data-sun]"), q(root, "[data-ok]")] };
  cache.set(root, c);
  return c;
}

/** draw moment k inside root at progress f (0 to 1) */
export function animateMoment(k: number, root: El, f: number) {
  const c = refs(root, k);
  if (k === 0) {
    const [fill, ring, mark, lit, dot, pill, lbl] = c.x;
    const t = out(seg(f, 0, 0.08));
    c.tile.forEach((e) => put(e, t, `scale(${(0.92 + 0.08 * t).toFixed(4)})`));
    put(lbl, out(seg(f, 0.06, 0.12)));
    // the code: each character rolls up into its key, and the key brightens as it fills
    c.key.forEach((key, i) => {
      const r = out(seg(f, 0.1 + i * 0.035, 0.17 + i * 0.035));
      key.style.setProperty("--on", r.toFixed(3));
      put(c.ch[i], r, `translateY(${((1 - r) * 110).toFixed(1)}%)`);
    });
    // the line draws from your AI to ReachAI, with a small light at its head
    const d = osmo(seg(f, 0.46, 0.72));
    put(lit, 1, `scaleX(${d.toFixed(4)})`);
    put(dot, sm(seg(d, 0, 0.08)) * (1 - sm(seg(d, 0.92, 1))), `translateX(${(d * LINE_W).toFixed(1)}px)`);
    // ReachAI powers on: the tile fills with light, one ring goes out
    const on = sm(seg(f, 0.72, 0.78));
    put(fill, on);
    mark.style.color = mix(DIMC, DARK, on);
    const rg = seg(f, 0.72, 0.9);
    put(ring, rg > 0 && rg < 1 ? 0.7 * (1 - rg) : 0, `scale(${(1 + 0.4 * rg).toFixed(4)})`);
    const p = out(seg(f, 0.8, 0.88));
    put(pill, p, `translate(-50%, ${((1 - p) * 6).toFixed(1)}px) scale(${(0.94 + 0.06 * p).toFixed(4)})`);
    tick(pill, seg(f, 0.86, 0.92));
    return;
  }
  if (k === 1) {
    const [hl, roll, sheen, sync] = c.x;
    // the switcher moves to each app in turn; the panel's numbers never change
    const at = [0.2, 0.36, 0.52, 0.68];
    let pos = 0;
    at.forEach((a) => { pos += osmo(seg(f, a - 0.05, a + 0.05)); });
    put(hl, out(seg(f, 0, 0.08)), `translateX(${(pos * SEG_W).toFixed(1)}px)`);
    c.app.forEach((a, i) => { a.style.color = mix(DIMC, DARK, clamp(1 - Math.abs(pos - i))); });
    roll.style.transform = `translateY(${(-pos * ROLL).toFixed(2)}px)`;
    // each switch sends one soft sheen across the panel and blinks the sync dot: the same account, opened somewhere else
    let sh = -1;
    at.forEach((a) => { const t = seg(f, a - 0.02, a + 0.12); if (t > 0 && t < 1) sh = t; });
    put(sheen, sh < 0 ? 0 : Math.sin(Math.PI * sh) * 0.9, `translateX(${(-100 + sh * 200).toFixed(1)}%)`);
    put(sync, sh < 0 ? 0.5 : 0.5 + 0.5 * Math.sin(Math.PI * sh));
    return;
  }
  if (k === 2) {
    const [you, btn, bar] = c.x;
    const [s1, s2, s3] = c.st;
    put(you, out(seg(f, 0, 0.04)));
    typeInto(you, you.dataset.text!, seg(f, 0, 0.24));
    you.classList.toggle("typing", f > 0 && f < 0.24);
    // the button: it arrives, is pressed, searches, and settles on the result
    const b = out(seg(f, 0.26, 0.31));
    const press = seg(f, 0.34, 0.39);
    put(btn, b, `translateY(${((1 - b) * 8).toFixed(1)}px) scale(${(1 - 0.045 * Math.sin(Math.PI * press)).toFixed(4)})`);
    btn.style.setProperty("--press", (Math.sin(Math.PI * press) * (press < 1 ? 1 : 0)).toFixed(3));
    const go = sm(seg(f, 0.38, 0.41)), done = sm(seg(f, 0.83, 0.86));
    put(s1, 1 - go, `translateY(${(-go * 8).toFixed(1)}px)`);
    put(s2, go * (1 - done), `translateY(${((1 - go) * 8 - done * 8).toFixed(1)}px)`);
    put(s3, done, `translateY(${((1 - done) * 8).toFixed(1)}px)`);
    tick(s3, seg(f, 0.86, 0.92));
    put(bar, (1 - done) * (go > 0 ? 1 : 0), `scaleX(${seg(f, 0.4, 0.82).toFixed(4)})`);
    // the creators fan out from behind the button, their fair prices counting up
    c.row.forEach((row, i) => {
      const r = out(seg(f, 0.48 + i * 0.09, 0.58 + i * 0.09));
      put(row, r, `translateY(${(-(1 - r) * 42 * (i + 1)).toFixed(1)}px) scale(${(0.96 + 0.04 * r).toFixed(4)})`);
      const pr = c.pr[i], fair = +pr.dataset.fair!;
      pr.textContent = `$${Math.round(fair * out(seg(f, 0.5 + i * 0.09, 0.68 + i * 0.09)))}`;
    });
    return;
  }
  const [clock, moon, sun, ok] = c.x;
  const n = c.note.length;
  // each reply arrives at the top and pushes the older ones down; the clock rolls to its time
  const arr = c.note.map((_, i) => out(seg(f, 0.08 + i * 0.22, 0.17 + i * 0.22)));
  c.note.forEach((e, i) => {
    let slot = 0;
    for (let j = i + 1; j < n; j++) slot += osmo(seg(f, 0.08 + j * 0.22, 0.15 + j * 0.22));
    const a = arr[i];
    put(e, a, `translateY(${(slot * SLOT - (1 - a) * 14).toFixed(1)}px) scale(${(0.97 + 0.03 * a).toFixed(4)})`);
  });
  const morning = sm(seg(f, 0.78, 0.84));
  let idx = morning;
  for (let i = 0; i < n; i++) idx += osmo(seg(f, 0.08 + i * 0.22, 0.14 + i * 0.22));
  clock.style.transform = `translateY(${(-idx * ROLL).toFixed(2)}px)`;
  put(moon, 1 - morning, `rotate(${(-40 * morning).toFixed(1)}deg)`);
  put(sun, morning, `rotate(${(40 * (1 - morning)).toFixed(1)}deg)`);
  const o = out(seg(f, 0.86, 0.94));
  put(ok, o, `translateY(${((1 - o) * 8).toFixed(1)}px)`);
}
