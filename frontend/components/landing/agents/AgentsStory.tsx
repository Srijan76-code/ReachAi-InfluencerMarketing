"use client";

// "Use ReachAI from the AI you already use". The black section after the journey, built on the layered image slider from Osmo
// (osmo.supply/demo/layered-image-slider), rebuilt for a dark, minimal page and driven by scroll instead of a click or a timer.
//
// What it copies from the slider: ONE progress value (c, 0 to 3) drives every layer, through the same easing (cubic-bezier .625 .05 0 1).
// The background images crossfade; the big words slide by offset x step (half the width) with the neighbours dimmed to 40%; the light text in
// front slides a shorter way, so the layers move at different speeds. What it changes: the progress comes from scroll (so it runs backwards and
// never jumps), there is no image card in front, and each step's own words are typed and drawn on the clock before the next step slides in.
//
// The stage is a sticky panel inside a tall track (no ScrollTrigger pin) and ONE scroll clock s (screens since the stage pinned) feeds a
// pure render(s), drawn in the GSAP ticker right after Lenis. While the stage is still scrolling in (s from -1 to 0) the wire from the road
// above is drawn into it and lands on the last letter of "Connect", the only letter that lights; then the power runs back through the word.
// The stage is a 1280 x 720 design space scaled by --k; the images fill the whole screen. Phones, tablets under 1180px and reduced motion get
// the plain stack of the finished story (.ax-stack); on desktop that stack is what screen readers read. Research and the owner's picks:
// docs/plans/use-it-from-your-ai-research.md. The image prompts: docs/plans/use-it-from-your-ai-images.md.
import { Fragment, useRef } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, seg, typeInto, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { ASK, AX, CONNECT, HUB, MORNING, N, STEPS, pad, type Row } from "./content";
import { Tick } from "./icons";
import "./agents.css";

const W = 1280, H = 720;
const FS = 168;                                   // the big word's size on the design canvas
const STEP = 760;                                 // how far a neighbouring word sits (Osmo: half the width; wider here so words never read as one phrase)
const NEIGHBOUR = 0.4;                            // and how bright (Osmo: 0.4)
const FRONT = 80;                                 // the light text in front slides a shorter way than the words

/** where each step starts, in screens of scroll since the stage pinned; the story ends at S_END and the stage lets go at once */
const B = [0, 1.9, 3.8, 5.9];
const CL = [1.1, 1.2, 1.5, 1.6];                  // how long each step's own words play, in screens
const OFF = [0.1, 0.2, 0.2, 0.2];                 // they start this long after the step starts, once the slide has settled
const S_END = 8.1;
const HALF = 0.3;                                 // half the width of a slide, in screens

// every typed or faded piece of a scene has a window [a, b] of the step's own progress f (0 to 1)
const CW = { prompt: [0, 0.4], rows: [[0.46, 0.6], [0.64, 0.8], [0.84, 0.94]], note: [0.94, 1] } as const;
const AW = { prompt: [0, 0.2], end: [0.96, 1] } as const;
const askRow = (i: number) => [0.2 + i * 0.095, 0.2 + i * 0.095 + 0.08] as const;
const MW = { head: [0, 0.05], events: [[0.06, 0.22], [0.26, 0.42], [0.46, 0.62]], cnt: [0.2, 0.22], hon: [0.66, 0.76], close: [0.8, 0.9], go: [0.92, 1] } as const;
const HUB_FROM = 0.04, HUB_SLOT = 0.14;           // six agents, 0.14 of the step each

const sm = (t: number) => t * t * (3 - 2 * t);

/** Osmo's easing, CustomEase "M0,0 C0.625,0.05 0,1 1,1" = cubic-bezier(.625, .05, 0, 1) */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const X = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const Y = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return Y(t);
  };
}
const osmo = bezier(0.625, 0.05, 0, 1);

// the hub (design canvas coordinates): the ReachAI chip in the middle, three names each side, a hairline from each name into the chip
const HX = W / 2, HY = 516, CHIP = 96;
const AGENT_Y = [HY - 68, HY, HY + 68];
const PORT_Y = [HY - 18, HY, HY + 18];
const lineL = (i: number) => `M494 ${AGENT_Y[i]}H512C552 ${AGENT_Y[i]} 552 ${PORT_Y[i]} ${HX - CHIP / 2} ${PORT_Y[i]}`;
const lineR = (i: number) => `M786 ${AGENT_Y[i]}H768C728 ${AGENT_Y[i]} 728 ${PORT_Y[i]} ${HX + CHIP / 2} ${PORT_Y[i]}`;

/** which agent is lit in slot k: they alternate sides, so the pulse bounces left, right, left... */
const slotAgent = (k: number) => ({ side: k % 2 === 0 ? ("l" as const) : ("r" as const), i: Math.floor(k / 2) });

// the first word: the wire lands on the top of its last letter. T_H is that letter's height above the baseline, T_STEM where its stem sits.
const T_H = 0.62, T_STEM = -0.02;
const PLUG_AT = 0.62;                              // the letter is this far down the screen at the moment of contact
const DIM = [107, 105, 99], INK = [241, 238, 230];
const mixc = (t: number) => `rgb(${DIM.map((d, i) => Math.round(d + (INK[i] - d) * t)).join(",")})`;

function StartButton() {
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className="lp-btn">{AX.button} <ArrowRight size={14} aria-hidden /></button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className="lp-btn">{AX.button} <ArrowRight size={14} aria-hidden /></Link></Show>
    </>
  );
}

/** a row of the transcript. Live: the text is typed by the clock (data-ty), the tick draws itself after it. Stack: all of it, finished. */
function RowEl({ r, win, live, plain }: { r: Row; win?: readonly [number, number]; live: boolean; plain?: boolean }) {
  const who = plain ? "" : r.who === "ai" ? "Your AI" : r.who === "you" ? "You" : "";
  return (
    <div className={`ax-row ${plain ? "name" : (r.who ?? "name")}`} {...(live && win ? { "data-a": win[0], "data-b": win[1] } : {})}>
      {!plain && <span className="w">{who}</span>}
      <span className="t"><span {...(live ? { "data-ty": "", "data-text": r.text } : {})}>{live ? "" : r.text}</span>{r.tick && <Tick />}</span>
    </div>
  );
}

export function AgentsStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const wire = stage.querySelector<SVGPathElement>("[data-wire]")!;
        const bgs = Array.from(stage.querySelectorAll<HTMLElement>(".ax-bg"));
        const titles = Array.from(stage.querySelectorAll<HTMLElement>("[data-title]"));
        const letters = Array.from(titles[0].querySelectorAll<HTMLElement>("[data-l]"));
        const lit = titles[0].querySelector<HTMLElement>("[data-lit]")!;
        const probe = titles[0].querySelector<HTMLElement>("[data-probe]")!;
        const chrome = Array.from(stage.querySelectorAll<HTMLElement>("[data-chrome]"));
        const fill = stage.querySelector<HTMLElement>("[data-fill]")!;
        const scenes = Array.from(stage.querySelectorAll<HTMLElement>("[data-sc]"));
        const cns = Array.from(stage.querySelectorAll<HTMLElement>("[data-cn]"));

        // typed and faded pieces of every scene
        type Block = { el: HTMLElement; a: number; b: number; ty: HTMLElement | null; text: string; tk: SVGPathElement | null };
        const blocks = scenes.map((sc) =>
          Array.from(sc.querySelectorAll<HTMLElement>("[data-a]")).map((b): Block => {
            const ty = b.matches("[data-ty]") ? b : b.querySelector<HTMLElement>("[data-ty]");
            return { el: b, a: +b.dataset.a!, b: +b.dataset.b!, ty, text: ty?.dataset.text ?? "", tk: b.querySelector<SVGPathElement>("[data-tk]") };
          }),
        );

        // the hub
        const hub = scenes[1];
        const hubNames = new Map<string, HTMLElement>(Array.from(hub.querySelectorAll<HTMLElement>("[data-ag]")).map((n) => [n.dataset.ag!, n]));
        const hubHead = new Map<string, SVGPathElement>(Array.from(hub.querySelectorAll<SVGPathElement>("[data-lh]")).map((n) => [n.dataset.lh!, n]));
        const hubLen = new Map<string, number>();
        hubHead.forEach((p, key) => hubLen.set(key, p.getTotalLength()));
        const pulse = hub.querySelector<SVGElement>("[data-pulse]")!;
        const capName = hub.querySelector<HTMLElement>("[data-cap-b]")!;
        const capText = hub.querySelector<HTMLElement>("[data-cap-t]")!;
        let capKey = "";

        // the morning's counter
        const digits = Array.from(scenes[3].querySelectorAll<HTMLElement>("[data-dg]"));

        let SC = 1, vh = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const setTrack = () => { track.style.height = `${vhNow() * (1 + S_END)}px`; };

        // ---------- measuring: where the wire must land ----------
        let wireTop = 0, slope = 1, sC = -0.3;
        const fit = () => {
          SC = Math.min(stage.clientWidth / W, stage.clientHeight / H);
          stage.style.setProperty("--k", SC.toFixed(4));
        };
        const measure = () => {
          vh = vhNow();
          // the words share one left edge, chosen so the last letter of the first word stands on the page's centre line (where the road's wire falls)
          const cx = lit.offsetLeft + lit.offsetWidth / 2 + T_STEM * FS;
          stage.style.setProperty("--x0", `${(W / 2 - cx).toFixed(1)}px`);
          const sr = stage.getBoundingClientRect(), pr = probe.getBoundingClientRect();
          const sw = stage.clientWidth;
          wireTop = pr.bottom - sr.top - T_H * FS * SC;       // the baseline minus the letter's height
          wire.parentElement!.setAttribute("viewBox", `0 0 ${sw} ${stage.clientHeight}`);
          wire.setAttribute("d", `M${sw / 2} 0V${wireTop.toFixed(2)}`);
          wire.style.strokeWidth = `${(2.5 * SC).toFixed(2)}px`;
          const rC = (1 - PLUG_AT) * vh + wireTop;            // px the stage has scrolled in when the head reaches the letter
          slope = wireTop / rC;
          sC = rC / vh - 1;                                   // the same moment, as a value of s
        };

        const roll = (e: HTMLElement, v: number) => {         // v: 0 in place, 1 waiting below, -1 gone above
          e.style.transform = `translateY(${(v * 100).toFixed(1)}%)`;
          e.style.opacity = String(1 - Math.min(1, Math.abs(v)));
        };

        const render = (s: number) => {
          // ONE progress value, as in the slider: it moves 0 to 3, one whole step at a time, each through the same easing
          let c = 0;
          for (let j = 1; j < N; j++) c += osmo(seg(s, B[j] - HALF, B[j] + HALF));

          // the wire: drawn into the stage while it scrolls in, then taken back up when the first word slides away
          const r = vh * (1 + Math.min(s, 0));
          const drawn = clamp(r * slope, 0, wireTop) * (1 - sm(seg(c, 0, 0.45)));
          wire.style.strokeDasharray = `${drawn.toFixed(2)} ${(wireTop + 20).toFixed(2)}`;

          // the images: each later one fades in over the one before it, which stays solid under it until it is fully covered
          const al = bgs.map((_, i) => (i === 0 ? sm(seg(s, -0.3, 0.2)) : osmo(seg(s, B[i] - HALF, B[i] + HALF))));
          bgs.forEach((bg, i) => {
            const covered = al.slice(i + 1).some((x) => x >= 0.999);
            const on = al[i] > 0.001 && !covered;
            bg.style.opacity = on ? al[i].toFixed(3) : "0";
            vis(bg, on);
          });

          // the chrome and the neighbouring words only appear once the stage has landed
          const gate = sm(seg(s, -0.1, 0.25));
          chrome.forEach((e) => { e.style.opacity = gate.toFixed(3); });
          fill.style.transform = `scaleX(${clamp(s / (B[3] + OFF[3] + CL[3])).toFixed(4)})`;
          cns.forEach((n, i) => roll(n, i - c));

          // the big words: x = offset x step, the active one 1, the others 0.4, two away nothing (the slider's rule, without its wrap-around)
          titles.forEach((t, i) => {
            const d = i - c, ad = Math.abs(d);
            const o = (ad <= 1 ? 1 - (1 - NEIGHBOUR) * ad : NEIGHBOUR * clamp(2 - ad)) * (i === 0 ? 1 : gate);
            t.style.transform = `translate3d(${(d * STEP).toFixed(1)}px,0,0)`;
            t.style.opacity = o.toFixed(3);
            vis(t, o > 0.005);
          });
          // the first word: the wire lights its last letter, and the power runs back through the rest
          const tl = sm(seg(s, sC, sC + 0.12)), q = seg(s, sC + 0.06, sC + 0.7);
          letters.forEach((l, k) => {
            const last = k === letters.length - 1;
            const d0 = ((letters.length - 2 - k) / (letters.length - 2)) * 0.6;
            l.style.color = mixc(last ? tl : sm(seg(q, d0, d0 + 0.4)));
          });

          // the light text in front: one scene per step, sliding a shorter way than the words
          scenes.forEach((sc, j) => {
            const d = j - c;
            const a = clamp(1 - Math.abs(d) * 2.4) * (j === 0 ? gate : 1);
            sc.style.opacity = a.toFixed(3);
            sc.style.transform = `translate3d(${(d * FRONT).toFixed(1)}px,0,0)`;
            vis(sc, a > 0.002);
            if (a <= 0.002) return;
            const f = clamp((s - B[j] - OFF[j]) / CL[j]);
            for (const b of blocks[j]) {
              const o = sm(seg(f, b.a - 0.004, b.a + 0.02));
              b.el.style.opacity = o.toFixed(3);
              vis(b.el, o > 0.01);
              if (b.ty) {
                const t = seg(f, b.a, b.b);
                typeInto(b.ty, b.text, t);
                b.ty.classList.toggle("typing", t > 0 && t < 1);
              }
              if (b.tk) b.tk.style.strokeDashoffset = (1 - sm(seg(f, b.b, b.b + 0.035))).toFixed(3);
            }
            if (j === 1) renderHub(f);
            if (j === 3) renderMorning(f);
          });
        };

        const slotIndexOf = (key: string) => {
          const side = key[0], i = +key.slice(1);
          return i * 2 + (side === "l" ? 0 : 1);
        };
        const renderHub = (f: number) => {
          const slots = 6;
          const k = clamp(Math.floor((f - HUB_FROM) / HUB_SLOT), 0, slots - 1);
          const u = seg(f, HUB_FROM + k * HUB_SLOT, HUB_FROM + (k + 1) * HUB_SLOT);
          const all = sm(seg(f, HUB_FROM + slots * HUB_SLOT, HUB_FROM + slots * HUB_SLOT + 0.06));
          const started = f >= HUB_FROM;
          const act = slotAgent(k);
          hubNames.forEach((nm, key) => {
            const isAct = started && key === `${act.side}${act.i}`;
            const done = started && slotIndexOf(key) < k;
            const base = 0.45 + 0.25 * (done ? 1 : 0);
            nm.style.opacity = (isAct ? 1 : base + (0.9 - base) * all).toFixed(3);
          });
          let pulseO = 0, pulseS = 1;
          hubHead.forEach((hd, key) => {
            const L = hubLen.get(key)!, isAct = started && key === `${act.side}${act.i}`;
            const t = isAct ? clamp(u / 0.7) : 0;
            const seglen = 0.3 * L, start = -seglen + (L + seglen) * sm(t);
            hd.style.strokeDasharray = `${seglen.toFixed(1)} ${(L * 2).toFixed(1)}`;
            hd.style.strokeDashoffset = (-start).toFixed(1);
            hd.style.opacity = isAct ? String(1 - seg(u, 0.68, 0.8)) : "0";
          });
          if (started) { const p = seg(u, 0.66, 1); pulseO = 0.5 * Math.sin(Math.PI * p) * (u > 0.66 ? 1 : 0); pulseS = 1 + 0.12 * p; }
          pulse.style.opacity = pulseO.toFixed(3);
          pulse.style.transform = `scale(${pulseS.toFixed(3)})`;
          // the caption says how this one connects; after the last, one line about the account
          const key = all > 0.5 ? "end" : started ? `${act.side}${act.i}` : "";
          if (key !== capKey) {
            capKey = key;
            if (key === "end") { capName.textContent = ""; capText.textContent = HUB.line; }
            else if (key) { const a = (act.side === "l" ? HUB.left : HUB.right)[act.i]; capName.textContent = `${a.name} · `; capText.textContent = a.how; }
            else { capName.textContent = ""; capText.textContent = ""; }
          }
        };

        const renderMorning = (f: number) => {
          const ends = MW.events.map((e) => e[1]);
          digits.forEach((d, k) => {
            const tin = sm(seg(f, ends[k] - 0.03, ends[k])), tout = k < 2 ? seg(f, ends[k + 1] - 0.03, ends[k + 1]) : 0;
            d.style.opacity = (tin * (1 - tout)).toFixed(3);
            d.style.transform = `translate3d(0,${((1 - tin) * 20 - tout * 20).toFixed(2)}px,0)`;
          });
        };

        // ---------- the clock ----------
        let last = NaN;
        const tick = () => {
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, S_END + 1.3);
          if (!Number.isFinite(s) || s === last) return;
          last = s;
          render(s);
        };

        const refresh = () => { setTrack(); fit(); measure(); last = NaN; tick(); };
        const ro = new ResizeObserver(refresh);
        ro.observe(stage);
        let dead = false;
        void document.fonts?.ready.then(() => { if (!dead) refresh(); });
        refresh();
        gsap.ticker.add(tick);

        return () => {
          dead = true;
          gsap.ticker.remove(tick);
          ro.disconnect();
          track.style.height = "";
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="ax-title" className="ax lp-dark">
      {/* Phones, tablets, reduced motion: the finished story as a plain stack. On desktop it is what screen readers read. */}
      <div className="ax-stack">
        <div className="lp-container">
          <div className="ax-hdr">
            <p className="ax-label">{AX.label}</p>
            <h2 id="ax-title" className="ax-h">{AX.title.join(" ")}</h2>
            <p className="ax-ssub">{AX.sub}</p>
          </div>
        </div>
        {STEPS.map((st, i) => (
          <div key={st.key} className={`ax-band b${i}`}>
            <div className="lp-container">
              <p className="no">{pad(i + 1)} / {pad(N)}</p>
              <h3>{st.name}</h3>
              <p className="ds">{st.text}</p>
              {i === 0 && (
                <>
                  <p className="ax-big">{CONNECT.prompt}</p>
                  <div className="ax-rows">{CONNECT.rows.map((r) => <RowEl key={r.text} r={r} live={false} />)}</div>
                  <p className="ax-note">{CONNECT.note}</p>
                </>
              )}
              {i === 1 && (
                <>
                  <ul className="names">{[...HUB.left, ...HUB.right].map((a) => <li key={a.name}>{a.name}</li>)}</ul>
                  <p className="ax-note">{HUB.line}</p>
                </>
              )}
              {i === 2 && (
                <>
                  <p className="ax-big">{ASK.prompt}</p>
                  <div className="ax-rows">{ASK.rows.map((r) => <RowEl key={r.text} r={r} live={false} />)}</div>
                  <p className="ax-end">{ASK.end}</p>
                </>
              )}
              {i === 3 && (
                <>
                  <p className="ax-who" style={{ marginTop: 24 }}>{MORNING.head}</p>
                  {MORNING.events.map((e) => (
                    <div key={e.time} className="ev"><span className="tm">{e.time}</span><span>{e.text}</span></div>
                  ))}
                  <p className="cnt"><b>3</b>{MORNING.counter}</p>
                  <p className="ax-note" style={{ marginTop: 8 }}>{MORNING.honest}</p>
                  <p className="cl">{MORNING.close}</p>
                  <div className="go"><StartButton /></div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: the stage scrolls in with the wire on it, then pins */}
      <div className="ax-live">
        <div className="ax-track" data-track>
          <div className="ax-stage" data-stage>
            <div className="ax-bg b0" /><div className="ax-bg b1" /><div className="ax-bg b2" />
            <div className="ax-bg b3"><div className="moonbox"><div className="moon" /><div className="floor" /></div></div>
            <div className="ax-grain" aria-hidden />
            <svg className="ax-wire" aria-hidden preserveAspectRatio="none"><path data-wire d="M0 0V0" style={{ strokeDasharray: "0 9999" }} /></svg>
            <div className="ax-canvas">
              <div className="ax-titles" aria-hidden>
                {STEPS.map((st, i) => (
                  <div key={st.key} className={`ax-t t${i}`} data-title>
                    {i === 0
                      ? <>{st.name.split("").map((ch, k, a) => <span key={k} data-l {...(k === a.length - 1 ? { "data-lit": "" } : {})}>{ch}</span>)}<span className="probe" data-probe /></>
                      : st.name}
                  </div>
                ))}
              </div>
              <div className="ax-head" aria-hidden data-chrome>
                <p className="ax-label">{AX.label}</p>
                <p className="ax-sub">{AX.title.join(" ")}</p>
              </div>
              <div className="ax-count" aria-hidden data-chrome>
                <span className="bar" />
                <div className="n">
                  <span className="cur">{STEPS.map((_, i) => <span key={i} data-cn>{pad(i + 1)}</span>)}</span>
                  <span className="all">&nbsp;/ {pad(N)}</span>
                </div>
              </div>
              <div className="ax-prog" aria-hidden data-chrome><i data-fill /></div>

              {/* 1 · Connect: your line, then your AI answers */}
              <div className="ax-sc" data-sc>
                <div className="ax-colL" aria-hidden>
                  <div data-a={CW.prompt[0]} data-b={CW.prompt[1]}>
                    <span className="ax-who">You</span>
                    <p className="ax-big" style={{ minHeight: "3.54em" }} data-ty data-text={CONNECT.prompt} />
                  </div>
                  <p className="ax-note" data-a={CW.note[0]} data-b={CW.note[1]}>{CONNECT.note}</p>
                </div>
                <div className="ax-colR" aria-hidden>
                  <div className="ax-rows">{CONNECT.rows.map((r, i) => <RowEl key={r.text} r={r} win={CW.rows[i]} live />)}</div>
                </div>
              </div>

              {/* 2 · Any AI */}
              <div className="ax-sc" data-sc>
                <div className="ax-hub" aria-hidden>
                  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
                    <rect className="chip" x={HX - CHIP / 2} y={HY - CHIP / 2} width={CHIP} height={CHIP} rx={24} />
                    <rect className="chip-pulse" data-pulse x={HX - CHIP / 2} y={HY - CHIP / 2} width={CHIP} height={CHIP} rx={24} style={{ transformOrigin: `${HX}px ${HY}px` }} />
                    {[0, 1, 2].map((i) => (
                      <Fragment key={i}>
                        <path className="base" d={lineL(i)} /><path className="head" data-lh={`l${i}`} d={lineL(i)} style={{ opacity: 0 }} />
                        <path className="base" d={lineR(i)} /><path className="head" data-lh={`r${i}`} d={lineR(i)} style={{ opacity: 0 }} />
                      </Fragment>
                    ))}
                  </svg>
                  <div className="chipname" style={{ left: HX - CHIP / 2, top: HY - CHIP / 2, width: CHIP, height: CHIP }}>{HUB.chip}</div>
                  {[0, 1, 2].map((i) => (
                    <Fragment key={i}>
                      <span className="ag l" data-ag={`l${i}`} style={{ top: AGENT_Y[i] - 16 }}>{HUB.left[i].name}</span>
                      <span className="ag r" data-ag={`r${i}`} style={{ top: AGENT_Y[i] - 16 }}>{HUB.right[i].name}</span>
                    </Fragment>
                  ))}
                  <p className="cap"><b data-cap-b /><span data-cap-t /></p>
                </div>
              </div>

              {/* 3 · Ask: the talk on the left, what it found on the right */}
              <div className="ax-sc" data-sc>
                <div className="ax-colL" aria-hidden>
                  <div data-a={AW.prompt[0]} data-b={AW.prompt[1]}>
                    <span className="ax-who">You</span>
                    <p className="ax-big" data-ty data-text={ASK.prompt} />
                  </div>
                  <div className="ax-rows">{ASK.rows.slice(0, 4).map((r, i) => <RowEl key={r.text} r={r} win={askRow(i)} live />)}</div>
                </div>
                <div className="ax-colR" aria-hidden>
                  <div className="ax-rows">{ASK.rows.slice(4).map((r, i) => <RowEl key={r.text} r={r} win={askRow(i + 4)} live plain />)}</div>
                  <p className="ax-end" data-a={AW.end[0]} data-b={AW.end[1]}>{ASK.end}</p>
                </div>
              </div>

              {/* 4 · Approve: what the night did on the left, the count and the way in on the right */}
              <div className="ax-sc ax-morn" data-sc>
                <div className="ax-colL" aria-hidden>
                  <p className="ax-who" data-a={MW.head[0]} data-b={MW.head[1]} style={{ marginBottom: 16 }}>{MORNING.head}</p>
                  {MORNING.events.map((e, i) => (
                    <div key={e.time} className="ev" data-a={MW.events[i][0]} data-b={MW.events[i][1]}>
                      <span className="tm">{e.time}</span>
                      <span className="t" data-ty data-text={e.text} />
                    </div>
                  ))}
                </div>
                <div className="ax-colR ax-morn-r">
                  <div className="cnt" aria-hidden data-a={MW.cnt[0]} data-b={MW.cnt[1]}>
                    <span className="dg">{[1, 2, 3].map((n) => <span key={n} data-dg>{n}</span>)}</span>
                    <span className="tx">{MORNING.counter}</span>
                  </div>
                  <p className="hon" aria-hidden data-a={MW.hon[0]} data-b={MW.hon[1]}>{MORNING.honest}</p>
                  <p className="cl" aria-hidden data-a={MW.close[0]} data-b={MW.close[1]}>{MORNING.close}</p>
                  <div className="go" data-a={MW.go[0]} data-b={MW.go[1]}><StartButton /></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
