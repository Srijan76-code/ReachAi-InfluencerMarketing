"use client";

// "Use ReachAI from the AI you already use" (owner, Dec 5, 2026). The black section after the journey. It is built like the problem and fix
// scene (docs/DESIGN_SYSTEM.md §5): a tall track, a position:sticky stage (no ScrollTrigger pin), ONE scroll clock, and every part a pure function
// of it, drawn in the GSAP ticker right after Lenis, so it runs backwards and nothing can disagree. Research and the owner's picks:
// docs/plans/use-it-from-your-ai-research.md.
//
// 1 The runway (in normal flow, black): the title as a giant poster in dim greys. The road's wire comes down from the light page above (the
//   journey draws its first part, this draws the rest) and plugs into one letter, the last I of "ReachAI", which is the only letter that lights.
// 2 The stage (pinned): top left the label and the promise, top right "01 / 04", left a dial (a ring of ticks that fills over the whole story, an
//   icon that swaps per step) with the list of four steps that scrolls beside it (the active one bright with its sentence, the rest dim); right,
//   the scene of the step drawn straight on the black, no card: 1 Connect (your line typed, the AI's answers), 2 Any AI (plain names, hairlines,
//   one lit at a time), 3 Ask (your sentence, then a transcript with ticks), 4 Approve (the night's drafts, "Drafts need your OK" counting 1 2 3,
//   Start free last). The WHOLE background changes per step: four lights in greys (a cone from the top, two side lights, a floor light, the moon),
//   crossfaded in painter's order so there is never a dip to black.
// The stage is a 1280 x 720 design space scaled by --k; the lights fill the whole screen. Phones, tablets under 1180px and reduced motion get
// the plain stack of the finished story (.ax-stack); on desktop that stack is what screen readers read.
import { Fragment, useRef } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, eq, seg, typeInto, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { ASK, AX, CONNECT, HUB, MORNING, N, STEPS, pad, type Row } from "./content";
import { StepIcon, Tick } from "./icons";
import "./agents.css";

const W = 1280, H = 720;
const CY = 390;                                   // the centre line of the left list, the dial and the scene

/** round to 2 decimals so the server and the browser print the same SVG numbers (no hydration warning) */
const rd = (n: number) => Math.round(n * 100) / 100;

/** where each step starts, in screens of scroll since the stage pinned; the story ends at S_END and the stage lets go at once */
const B = [0, 2.0, 4.1, 6.7];
const S_END = 9.3;
const CL = [1.4, 1.5, 2.0, 2.1];                  // how long each step's own content plays, in screens
const OFF = 0.2;                                  // it starts this long after the step starts, once the new light has come in
const FADE = 0.3;                                 // half the width of a light's crossfade, and of the list's move

// every typed or faded piece of a scene has a window [a, b] of the step's own progress f (0 to 1)
const CW = { prompt: [0, 0.36], rows: [[0.4, 0.54], [0.57, 0.76], [0.79, 0.9]], note: [0.94, 1] } as const;
const AW = { prompt: [0, 0.18], end: [0.95, 1] } as const;
const askRow = (i: number) => [0.2 + i * 0.095, 0.2 + i * 0.095 + 0.08] as const;
const MW = { head: [0, 0.05], events: [[0.06, 0.22], [0.26, 0.42], [0.46, 0.62]], cnt: [0.2, 0.22], hon: [0.66, 0.76], close: [0.8, 0.9], go: [0.92, 1] } as const;
const HUB_FROM = 0.04, HUB_SLOT = 0.14;           // six agents, 0.14 of the step each

const sm = (t: number) => t * t * (3 - 2 * t);
const TICKS = 72;

// the hub (scene coordinates, 712 wide): the ReachAI chip in the middle, three names each side, a hairline from each name into the chip
const HX = 348, HY = CY, CHIP = 120;
const AGENT_Y = [HY - 140, HY, HY + 140];
const PORT_Y = [HY - 24, HY, HY + 24];
const LEFT_EDGE = 172, RIGHT_EDGE = 524;
const lineL = (i: number) => `M${LEFT_EDGE} ${AGENT_Y[i]}H${HX - 60 - 88}C${HX - 60 - 44} ${AGENT_Y[i]} ${HX - 60 - 44} ${PORT_Y[i]} ${HX - 60} ${PORT_Y[i]}`;
const lineR = (i: number) => `M${RIGHT_EDGE} ${AGENT_Y[i]}H${HX + 60 + 88}C${HX + 60 + 44} ${AGENT_Y[i]} ${HX + 60 + 44} ${PORT_Y[i]} ${HX + 60} ${PORT_Y[i]}`;

/** which agent is lit in slot k: they alternate sides, so the pulse bounces left, right, left... */
const slotAgent = (k: number) => ({ side: k % 2 === 0 ? ("l" as const) : ("r" as const), i: Math.floor(k / 2) });

function StartButton() {
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className="lp-btn">{AX.button} <ArrowRight size={14} aria-hidden /></button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className="lp-btn">{AX.button} <ArrowRight size={14} aria-hidden /></Link></Show>
    </>
  );
}

/** a row of the transcript. Live: the text is typed by the clock (data-ty), the tick draws itself after it. Stack: all of it, finished. */
function RowEl({ r, win, live }: { r: Row; win?: readonly [number, number]; live: boolean }) {
  const who = r.who === "ai" ? "Your AI" : r.who === "you" ? "You" : "";
  return (
    <div className={`ax-row ${r.who ?? "name"}`} {...(live && win ? { "data-a": win[0], "data-b": win[1] } : {})}>
      <span className="w">{who}</span>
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
        const runway = el.querySelector<HTMLElement>("[data-runway]")!;
        const poster = runway.querySelector<HTMLElement>("[data-poster]")!;
        const lit = runway.querySelector<HTMLElement>("[data-lit]")!;
        const probe = runway.querySelector<HTMLElement>("[data-probe]")!;
        const wire = runway.querySelector<SVGPathElement>("[data-wire]")!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const bgs = Array.from(stage.querySelectorAll<HTMLElement>(".ax-bg"));
        const scenes = Array.from(stage.querySelectorAll<HTMLElement>("[data-sc]"));
        const items = Array.from(stage.querySelectorAll<HTMLElement>("[data-item]"));
        const dss = Array.from(stage.querySelectorAll<HTMLElement>("[data-ds]"));
        const cns = Array.from(stage.querySelectorAll<HTMLElement>("[data-cn]"));
        const tks = Array.from(stage.querySelectorAll<SVGLineElement>("[data-t]"));
        const ics = Array.from(stage.querySelectorAll<HTMLElement>("[data-ic]"));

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

        let SC = 1, vw = 0, vh = 0;
        const vhNow = () => Math.max(1, window.innerHeight);
        const setTrack = () => { track.style.height = `${vhNow() * (1 + S_END)}px`; };

        // ---------- the wire's second half, on the runway ----------
        let wireTop = 0, wireX = 0, slope = 0, rC = 0, litAt = 0;
        const CAP = 0.7;                                      // Satoshi's cap height, in em: where the lit letter's stem begins
        const PLUG_AT = 0.66;                                 // the letter is this far down the screen at the moment of contact
        const measureRunway = () => {
          vw = runway.clientWidth; vh = vhNow();
          SC = Math.min(vw / W, vh / H);
          poster.style.setProperty("--dx", "0px");
          const rr = runway.getBoundingClientRect(), lr = lit.getBoundingClientRect(), pr = probe.getBoundingClientRect();
          const cx = lr.left + lr.width / 2 - rr.left;
          const dx = Math.round(vw / 2 - cx);                // move the title so the lit letter stands exactly on the wire (the page's centre line)
          poster.style.setProperty("--dx", `${dx}px`);
          const fs = parseFloat(getComputedStyle(poster).fontSize);
          wireX = vw / 2;
          wireTop = pr.bottom - rr.top - CAP * fs;           // the baseline minus the cap height
          const rh = runway.clientHeight;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${vw} ${rh}`);
          wire.setAttribute("d", `M${wireX} 0V${wireTop.toFixed(2)}`);
          wire.style.strokeWidth = `${(2.5 * SC).toFixed(2)}px`;
          rC = (1 - PLUG_AT) * vh + wireTop;                // runway scroll at which the head reaches the letter
          slope = wireTop / rC;
          litAt = rC;
          poster.dataset.ready = "";
        };

        const drawRunway = () => {
          const r = vh - runway.getBoundingClientRect().top;  // px the runway has scrolled in
          const drawn = clamp(r * slope, 0, wireTop);
          wire.style.strokeDasharray = `${drawn.toFixed(2)} ${(wireTop + 20).toFixed(2)}`;
          const t = sm(seg(r, litAt, litAt + 0.22 * vh));
          const c = (a: number, b: number) => Math.round(a + (b - a) * t);
          lit.style.color = `rgb(${c(0x6b, 0xf1)},${c(0x69, 0xee)},${c(0x63, 0xe6)})`;
        };

        // ---------- the stage ----------
        const fit = () => {
          SC = Math.min(stage.clientWidth / W, stage.clientHeight / H);
          stage.style.setProperty("--k", SC.toFixed(4));
        };
        const lastQ = { v: -1 };
        const roll = (e: HTMLElement, v: number) => {         // v: 0 in place, 1 waiting below, -1 gone above
          e.style.transform = `translateY(${(v * 100).toFixed(1)}%)`;
          e.style.opacity = String(1 - Math.min(1, Math.abs(v)));
        };

        const render = (s: number) => {
          // the lights: each later one fades in over the one before it, which stays solid under it until it is fully covered
          const al = bgs.map((_, i) => (i === 0 ? 1 : sm(seg(s, B[i] - FADE, B[i] + FADE))));
          bgs.forEach((bg, i) => {
            const covered = al.slice(i + 1).some((x) => x >= 0.999);
            const on = al[i] > 0.001 && !covered;
            bg.style.opacity = on ? al[i].toFixed(3) : "0";
            vis(bg, on);
          });

          // the list: one number c moves 0 to 3, steadily across each boundary; everything on the left is a function of it
          let c = 0;
          for (let j = 1; j < N; j++) c += sm(seg(s, B[j] - FADE, B[j] + FADE));
          items.forEach((it, i) => {
            const d = i - c, ad = Math.abs(d);
            it.style.transform = `translate3d(0,${(d * 136).toFixed(1)}px,0)`;
            it.style.opacity = (ad >= 2 ? 0 : 0.5 + 0.5 * (1 - Math.min(1, ad)) - 0.5 * Math.max(0, ad - 1)).toFixed(3);
            dss[i].style.opacity = String(clamp(1 - ad * 2.2));
          });
          cns.forEach((n, i) => roll(n, i - c));
          ics.forEach((ic, i) => { ic.style.opacity = String(clamp(1 - Math.abs(i - c) * 2.5)); });

          // the dial: a ring of ticks that fills over the whole story
          const g = clamp(s / S_END), n = g * TICKS;
          const q = Math.floor(n * 8);
          if (q !== lastQ.v) {
            lastQ.v = q;
            tks.forEach((t, i) => { t.style.opacity = (i + 1 <= n ? 0.92 : i < n ? 0.18 + 0.74 * (n - i) : 0.18).toFixed(3); });
          }

          // the scenes
          scenes.forEach((sc, j) => {
            const fin = j === 0 ? 1 : sm(seg(s, B[j] + 0.05, B[j] + 0.3));
            const fout = j === N - 1 ? 1 : 1 - sm(seg(s, B[j + 1] - FADE, B[j + 1] - 0.05));
            const a = fin * fout;
            sc.style.opacity = a.toFixed(3);
            vis(sc, a > 0.002);
            if (a <= 0.002) return;
            const f = clamp((s - B[j] - OFF) / CL[j]);
            for (const b of blocks[j]) {
              const o = sm(seg(f, b.a - 0.004, b.a + 0.02));
              b.el.style.opacity = o.toFixed(3);
              vis(b.el, o > 0.01);
              if (b.ty) {
                const t = seg(f, b.a, b.b);
                typeInto(b.ty, b.text, t);
                b.ty.classList.toggle("typing", t > 0 && t < 1);
              }
              if (b.tk) b.tk.style.strokeDashoffset = (1 - eq(seg(f, b.b, b.b + 0.035))).toFixed(3);
            }
            if (j === 1) renderHub(f);
            if (j === 3) renderMorning(f);
          });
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
            const seglen = 0.3 * L, start = -seglen + (L + seglen) * eq(t);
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
        const slotIndexOf = (key: string) => {
          const side = key[0], i = +key.slice(1);
          return i * 2 + (side === "l" ? 0 : 1);
        };

        const renderMorning = (f: number) => {
          const ends = MW.events.map((e) => e[1]);
          digits.forEach((d, k) => {
            const tin = eq(seg(f, ends[k] - 0.03, ends[k])), tout = k < 2 ? seg(f, ends[k + 1] - 0.03, ends[k + 1]) : 0;
            d.style.opacity = (tin * (1 - tout)).toFixed(3);
            d.style.transform = `translate3d(0,${((1 - tin) * 20 - tout * 20).toFixed(2)}px,0)`;
          });
        };

        // ---------- the clock ----------
        let last = NaN, lastR = NaN;
        const tick = () => {
          const rr = runway.getBoundingClientRect().top;
          if (rr !== lastR && rr < vhNow() * 1.2 && rr > -runway.clientHeight - 100) { lastR = rr; drawRunway(); }
          const vhh = vhNow();
          const s = -track.getBoundingClientRect().top / vhh;
          if (!Number.isFinite(s) || s === last) return;
          if (s < -1.3 || s > S_END + 1.3) { if (Number.isNaN(last) || last >= -1.3 && last <= S_END + 1.3) { last = s; render(clamp(s, -1.3, S_END + 1.3)); } return; }
          last = s;
          render(s);
        };

        const refresh = () => { setTrack(); fit(); measureRunway(); last = NaN; lastR = NaN; tick(); };
        const ro = new ResizeObserver(refresh);
        ro.observe(stage);
        ro.observe(runway);
        let dead = false;
        void document.fonts?.ready.then(() => { if (!dead) refresh(); });
        refresh();
        gsap.ticker.add(tick);

        return () => {
          dead = true;
          gsap.ticker.remove(tick);
          ro.disconnect();
          track.style.height = "";
          delete poster.dataset.ready;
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

      {/* Desktop: the runway with the wire and the poster, then the pinned scene */}
      <div className="ax-live">
        <div className="ax-runway" data-runway>
          <svg className="ax-wire" aria-hidden preserveAspectRatio="none"><path data-wire d="M0 0V0" style={{ strokeDasharray: "0 9999" }} /></svg>
          <h2 className="ax-poster" data-poster aria-hidden>
            <span className="ln">Use Reach<span className="warm">A</span><span data-lit style={{ color: "var(--ax-dim)" }}>I</span><span className="probe" data-probe /> from</span>
            <span className="ln">{AX.title[1]}</span>
          </h2>
        </div>

        <div className="ax-track" data-track>
          <div className="ax-stage" data-stage>
            <div className="ax-bg b0" /><div className="ax-bg b1" /><div className="ax-bg b2" /><div className="ax-bg b3"><div className="moon" /></div>
            <div className="ax-grain" aria-hidden />
            <div className="ax-canvas">
              <div className="ax-head" aria-hidden>
                <p className="ax-label">{AX.label}</p>
                <p className="ax-sub">{AX.sub}</p>
              </div>
              <div className="ax-count" aria-hidden>
                <span className="bar" />
                <div className="n">
                  <span className="cur">{STEPS.map((_, i) => <span key={i} data-cn>{pad(i + 1)}</span>)}</span>
                  <span className="all">&nbsp;/ {pad(N)}</span>
                </div>
              </div>

              <div className="ax-dial" aria-hidden>
                <svg viewBox="0 0 144 144">
                  {Array.from({ length: TICKS }, (_, i) => {
                    const a = (i / TICKS) * Math.PI * 2, major = i % (TICKS / 4) === 0, r1 = 70, r0 = major ? 58 : 64;
                    return <line key={i} data-t className="tk" style={{ opacity: 0.18 }} x1={rd(72 + r0 * Math.sin(a))} y1={rd(72 - r0 * Math.cos(a))} x2={rd(72 + r1 * Math.sin(a))} y2={rd(72 - r1 * Math.cos(a))} />;
                  })}
                </svg>
                {STEPS.map((st) => <div key={st.key} className="ic" data-ic><StepIcon k={st.key} /></div>)}
              </div>
              <div className="ax-list" aria-hidden>
                {STEPS.map((st) => (
                  <div key={st.key} className="ax-item" data-item>
                    <span className="nm">{st.name}</span>
                    <p className="ds" data-ds>{st.text}</p>
                  </div>
                ))}
              </div>

              <div className="ax-scenes">
                {/* 1 · Connect */}
                <div className="ax-sc" data-sc>
                  <div className="ax-col" aria-hidden>
                    <div data-a={CW.prompt[0]} data-b={CW.prompt[1]}>
                      <span className="ax-who">You</span>
                      <p className="ax-big" style={{ minHeight: "3.54em" }} data-ty data-text={CONNECT.prompt} />
                    </div>
                    <div className="ax-rows">{CONNECT.rows.map((r, i) => <RowEl key={r.text} r={r} win={CW.rows[i]} live />)}</div>
                    <p className="ax-note" data-a={CW.note[0]} data-b={CW.note[1]}>{CONNECT.note}</p>
                  </div>
                </div>

                {/* 2 · Any AI */}
                <div className="ax-sc" data-sc>
                  <div className="ax-hub" aria-hidden>
                    <svg viewBox="0 0 712 720" width={712} height={720}>
                      <rect className="chip" x={HX - CHIP / 2} y={HY - CHIP / 2} width={CHIP} height={CHIP} rx={28} />
                      <rect className="chip-pulse" data-pulse x={HX - CHIP / 2} y={HY - CHIP / 2} width={CHIP} height={CHIP} rx={28} style={{ transformOrigin: `${HX}px ${HY}px` }} />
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

                {/* 3 · Ask */}
                <div className="ax-sc" data-sc>
                  <div className="ax-col" aria-hidden>
                    <div data-a={AW.prompt[0]} data-b={AW.prompt[1]}>
                      <span className="ax-who">You</span>
                      <p className="ax-big" data-ty data-text={ASK.prompt} />
                    </div>
                    <div className="ax-rows">{ASK.rows.map((r, i) => <RowEl key={r.text} r={r} win={askRow(i)} live />)}</div>
                    <p className="ax-end" data-a={AW.end[0]} data-b={AW.end[1]}>{ASK.end}</p>
                  </div>
                </div>

                {/* 4 · Approve */}
                <div className="ax-sc" data-sc>
                  <div className="ax-col ax-morn">
                    <p className="ax-who" aria-hidden data-a={MW.head[0]} data-b={MW.head[1]} style={{ marginBottom: 16 }}>{MORNING.head}</p>
                    <div aria-hidden>
                      {MORNING.events.map((e, i) => (
                        <div key={e.time} className="ev" data-a={MW.events[i][0]} data-b={MW.events[i][1]}>
                          <span className="tm">{e.time}</span>
                          <span className="t" data-ty data-text={e.text} />
                        </div>
                      ))}
                    </div>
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
      </div>
    </section>
  );
}
