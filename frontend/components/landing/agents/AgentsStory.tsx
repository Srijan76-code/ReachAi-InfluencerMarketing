"use client";

// "Use it from your AI" (owner, Dec 5): one dark stage that tells it in four chapters and dissolves from one to the next as you scroll:
//   1 Plug in   the word "always on" in greys, only its last letter lit, a cable from it plugs into a Connected card
//   2 Hub       six agents around one ReachAI card, light pulses along hairlines
//   3 You ask   a chat card: you type, send, the agent works, a draft waits for you
//   4 Morning   the moon, the title, three overnight cards, "Drafts need your OK" counting 1 2 3, Start free last
//
// How it moves (docs/DESIGN_SYSTEM.md §5): a tall track with a position:sticky stage, no ScrollTrigger pin. `s` is the scroll in screens since the
// stage pinned (negative while it arrives). Every part is a pure function of `s`, drawn in the GSAP ticker right after Lenis: a chapter's opacity
// (the dissolve), each item's fade or draw (data-k / data-s below), the typed letters and the counter digits. No timers, no extra smoothing, so
// it runs backwards. The track ends 0.3 screens after the button is in: the stage lets go and the page scrolls straight on (no rest).
// The pulses along the hub lines and the typing caret are ambient CSS loops that run only while their chapter is on screen.
//
// Phones, tablets under 1180px and reduced motion: no stage, a plain stack of the finished story (.ax-stack). On desktop that stack is what
// screen readers read; the animated stage is aria-hidden except the Start free button.
import { Fragment, useRef } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight, ArrowUp } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { eq, seg } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { AGENTS } from "./content";
import "./agents.css";

/** where chapter i hands over to chapter i + 1, in screens; FADE is half the width of that dissolve */
const B = [1.0, 2.0, 3.55];
const FADE = 0.12;
const S_END = 5.1;                 // scroll length of the whole pin, in screen heights
const W = 1280, H = 720;           // the design canvas, scaled to fit the screen

const sm = (t: number) => t * t * (3 - 2 * t);
const chapterOpacity = (i: number, s: number) => {
  const fin = i === 0 ? 1 : sm(seg(s, B[i - 1] - FADE, B[i - 1] + FADE));
  const fout = i === 3 ? 1 : 1 - sm(seg(s, B[i] - FADE, B[i] + FADE));
  return fin * fout;
};

// scroll windows, in screens. "a,b" = fades in over that stretch; "win" = a,b in and c,d out; "draw" = line draws a to b; "type" = a,b,clearAt
const T = {
  // 1 plug in
  lit: "-0.5,0,99,99", cable: "-0.4,0.35", copy: "-0.5,-0.1", card: "0.3,0.55",
  // 2 hub: line, pill, hub, title
  hubCard: "1.15,1.35", hubTitle: "1.3,1.5",
  // 3 you ask
  chat: "2.0,2.2", type: "2.2,2.65,2.7", bubble: "2.7,2.85", result: "3.2,3.32", draft: "3.33,3.45",
  // 4 morning
  title: "3.55,3.8", count: "4.15,4.3", cta: "4.6,4.8",
};
const stepAt = (k: number) => 2.85 + k * 0.13;                        // a step row appears, then its spinner turns into a tick 0.1 later
const eventAt = (k: number) => `${3.75 + k * 0.13},${3.88 + k * 0.13}`;
const digitWin = (k: number) => `${4.15 + k * 0.13},${4.22 + k * 0.13},${k < 2 ? 4.28 + k * 0.13 : 99},${k < 2 ? 4.35 + k * 0.13 : 99}`;

// the hub's lines: pill edge to a port on the hub card. y of the three pills, and the ports on the card's two sides
const PILL_Y = [136, 306, 476], PORT_Y = [278, 306, 334];
const HUB = { x: 552, y: 238, w: 176, h: 136 };
const PILL_W = 168;
const lineL = (k: number) => `M${168 + PILL_W} ${PILL_Y[k]}H400C468 ${PILL_Y[k]} 468 ${PORT_Y[k]} ${HUB.x} ${PORT_Y[k]}`;
const lineR = (k: number) => `M${W - 168 - PILL_W} ${PILL_Y[k]}H880C812 ${PILL_Y[k]} 812 ${PORT_Y[k]} ${HUB.x + HUB.w} ${PORT_Y[k]}`;
const LETTER_TONE = ["#2a2926", "#33322f", "#403f3b", "#4f4d49", "#615f5a", "#76746e", "", "#9a978f"];

type Item = { el: HTMLElement | SVGElement; kind: string; n: number[]; text?: string };

export function AgentsStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const stage = el.querySelector<HTMLElement>(".ax-stage")!;
        const chs = Array.from(el.querySelectorAll<HTMLElement>(".ax-ch"));
        const moon = el.querySelector<HTMLElement>(".ax-moon")!;
        const items: Item[] = Array.from(el.querySelectorAll<HTMLElement | SVGElement>("[data-k]")).map((n) => ({
          el: n,
          kind: n.dataset.k!,
          n: (n.dataset.s ?? "").split(",").map(Number),
          text: n.dataset.text,
        }));
        const typed = new Map<Item, string>();
        let last = NaN;

        const vh = () => Math.max(1, window.innerHeight);
        const setTrack = () => { el.style.height = `${vh() * (1 + S_END)}px`; };
        const refresh = () => {
          setTrack();
          stage.style.setProperty("--k", String(Math.min(window.innerWidth / W, vh() / H)));
          last = NaN;
          tick();
        };

        const render = (s: number) => {
          chs.forEach((ch, i) => {
            const o = chapterOpacity(i, s);
            ch.style.opacity = o.toFixed(3);
            ch.style.visibility = o < 0.002 ? "hidden" : "visible";
          });
          el.toggleAttribute("data-hub", chapterOpacity(1, s) > 0.02);
          el.toggleAttribute("data-chat", chapterOpacity(2, s) > 0.02);
          moon.style.transform = `scale(${(1.05 - 0.05 * seg(s, B[2], S_END)).toFixed(4)})`;
          for (const it of items) {
            const [a, b, c, d] = it.n;
            const e = it.el as HTMLElement;
            if (it.kind === "fade") {
              const t = eq(seg(s, a, b));
              e.style.opacity = t.toFixed(3);
              e.style.transform = `translate3d(0,${((1 - t) * 12).toFixed(2)}px,0)`;
            } else if (it.kind === "win") {
              e.style.opacity = (eq(seg(s, a, b)) * (1 - seg(s, c, d))).toFixed(3);
            } else if (it.kind === "roll") {              // a counter digit: rises in from below, leaves upward
              const tin = eq(seg(s, a, b)), tout = seg(s, c, d);
              e.style.opacity = (tin * (1 - tout)).toFixed(3);
              e.style.transform = `translate3d(0,${((1 - tin) * 20 - tout * 20).toFixed(2)}px,0)`;
            } else if (it.kind === "draw") {
              e.style.strokeDashoffset = (1 - seg(s, a, b)).toFixed(4);
            } else if (it.kind === "type") {
              const full = it.text ?? "";
              const txt = s >= c ? "" : full.slice(0, Math.round(full.length * seg(s, a, b)));
              if (typed.get(it) !== txt) { typed.set(it, txt); e.textContent = txt; }
            }
          }
        };

        const tick = () => {
          const s = -el.getBoundingClientRect().top / vh();
          if (s === last) return;
          last = s;
          render(s);
        };

        const ro = new ResizeObserver(refresh);
        ro.observe(document.documentElement);
        document.fonts?.ready.then(refresh);
        refresh();
        el.dataset.ready = "";
        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          ro.disconnect();
          delete el.dataset.ready;
          el.removeAttribute("data-hub");
          el.removeAttribute("data-chat");
          el.style.height = "";
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const { word, connect, connected, hub, ask, morning } = AGENTS;
  const cta = (
    <>
      <Show when="signed-out"><SignUpButton><button className="lp-btn">{morning.cta}<ArrowRight size={15} aria-hidden /></button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className="lp-btn">{morning.cta}<ArrowRight size={15} aria-hidden /></Link></Show>
    </>
  );

  return (
    <section ref={root} className="ax lp-dark">
      <div className="ax-stage">
        {/* 1 plug in */}
        <div className="ax-ch ax-ch1" aria-hidden>
          <div className="ax-canvas">
            <div className="ax-word">
              {word.map((c, i) => {
                if (i < word.length - 1) return <span key={i} style={LETTER_TONE[i] ? { color: LETTER_TONE[i] } : undefined}>{c === " " ? " " : c}</span>;
                return (
                  <span key={i} className="ax-n">
                    <span className="ax-n-dim">{c}</span>
                    <span className="ax-n-lit" data-k="win" data-s={T.lit}>{c}</span>
                    <svg className="ax-cable" width="260" height="300" viewBox="0 0 260 300" fill="none">
                      <path d="M0 0V196C0 240 22 262 66 262H190" stroke="var(--lp-ink)" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round" />
                      <path className="ax-cable-lit" d="M0 0V196C0 240 22 262 66 262H190" stroke="var(--lp-ink)" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1} data-k="draw" data-s={T.cable} />
                    </svg>
                    <div className="ax-card ax-connected" data-k="fade" data-s={T.card}>
                      <div className="ax-lab">{connected.label}<i className="ax-dot" /></div>
                      <p className="ax-sub">{connected.sub}</p>
                    </div>
                  </span>
                );
              })}
            </div>
            <div className="ax-connect" data-k="fade" data-s={T.copy}>
              <p>{connect[0]}</p>
              <p className="ax-sub">{connect[1]}</p>
            </div>
          </div>
        </div>

        {/* 2 hub */}
        <div className="ax-ch ax-ch2" aria-hidden>
          <div className="ax-canvas">
            <svg className="ax-lines" viewBox={`0 0 ${W} ${H}`} fill="none">
              {[0, 1, 2].map((k) => (
                <Fragment key={k}>
                  {[lineL(k), lineR(k)].map((d, j) => (
                    <g key={j}>
                      <path d={d} stroke="var(--lp-ink)" strokeOpacity=".16" strokeWidth="1" pathLength={1} strokeDasharray={1} strokeDashoffset={1} data-k="draw" data-s={`${1.1 + k * 0.05},${1.4 + k * 0.05}`} />
                      <path className="ax-pulse" style={{ animationDelay: `${-(k * 2 + j) * 0.8}s` }} d={d} stroke="var(--lp-ink)" strokeWidth="1.6" strokeLinecap="round" pathLength={100} data-k="win" data-s="1.45,1.6,99,99" />
                    </g>
                  ))}
                </Fragment>
              ))}
            </svg>
            {hub.left.map((n, k) => (
              <div key={n} className="ax-pill" style={{ left: 168, top: PILL_Y[k] - 24 }} data-k="fade" data-s={`${1.05 + k * 0.05},${1.25 + k * 0.05}`}>{n}</div>
            ))}
            {hub.right.map((n, k) => (
              <div key={n} className="ax-pill" style={{ left: W - 168 - PILL_W, top: PILL_Y[k] - 24 }} data-k="fade" data-s={`${1.05 + (k + 3) * 0.05},${1.25 + (k + 3) * 0.05}`}>{n}</div>
            ))}
            <div className="ax-hubwrap" style={{ left: HUB.x, top: HUB.y, width: HUB.w, height: HUB.h }} data-k="fade" data-s={T.hubCard}>
              <i className="ax-ping" />
              <div className="ax-card ax-hub">
                <p className="ax-name">{hub.name}</p>
                <p className="ax-lab">{hub.line}</p>
              </div>
            </div>
            <h2 className="ax-title ax-hub-title" data-k="fade" data-s={T.hubTitle}>{hub.title}</h2>
          </div>
        </div>

        {/* 3 you ask */}
        <div className="ax-ch ax-ch3" aria-hidden>
          <div className="ax-canvas">
            <div className="ax-card ax-chat" data-k="fade" data-s={T.chat}>
              <div className="ax-chat-h"><i className="ax-dot" /><span className="ax-lab">{ask.who}</span></div>
              <div className="ax-thread">
                <p className="ax-bubble" data-k="fade" data-s={T.bubble}>{ask.prompt}</p>
                <ul className="ax-steps">
                  {ask.steps.map((t, k) => (
                    <li key={t} data-k="fade" data-s={`${stepAt(k)},${stepAt(k) + 0.08}`}>
                      <span className="ax-ico">
                        <i className="ax-spin" data-k="win" data-s={`${stepAt(k)},${stepAt(k) + 0.04},${stepAt(k) + 0.1},${stepAt(k) + 0.14}`} />
                        <svg className="ax-tick" viewBox="0 0 16 16" width="16" height="16" fill="none" data-k="win" data-s={`${stepAt(k) + 0.1},${stepAt(k) + 0.14},99,99`}>
                          <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="var(--lp-ink)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="ax-result" data-k="fade" data-s={T.result}>
                  <p>{ask.result[0]}</p>
                  <p className="ax-sub">{ask.result[1]}</p>
                </div>
                <p className="ax-chip ax-lab" data-k="fade" data-s={T.draft}>{ask.draft}</p>
              </div>
              <div className="ax-composer">
                <span className="ax-typed" data-k="type" data-s={T.type} data-text={ask.prompt} />
                <i className="ax-send"><ArrowUp size={16} aria-hidden /></i>
              </div>
            </div>
          </div>
        </div>

        {/* 4 morning */}
        <div className="ax-ch ax-ch4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ax-moon" src="/landing/mcp/moon.webp" alt="" aria-hidden />
          <div className="ax-canvas">
            <h2 className="ax-title ax-morning-title" data-k="fade" data-s={T.title} aria-hidden>{morning.title[0]}<br />{morning.title[1]}</h2>
            <div className="ax-events" aria-hidden>
              {morning.events.map(([time, text], k) => (
                <div key={time} className="ax-card ax-event" data-k="fade" data-s={eventAt(k)}>
                  <span className="ax-lab">{time}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
            <div className="ax-count" data-k="fade" data-s={T.count} aria-hidden>
              <span className="ax-lab">{morning.counter}</span>
              <span className="ax-digits">
                {[1, 2, 3].map((n, k) => <span key={n} data-k="roll" data-s={digitWin(k)}>{n}</span>)}
              </span>
            </div>
            <div className="ax-cta" data-k="fade" data-s={T.cta}>{cta}</div>
          </div>
        </div>
      </div>

      {/* phones, tablets and reduced motion: the finished story as a plain stack; screen readers read it on desktop too */}
      <div className="ax-stack">
        <div className="ax-stack-in">
          <h2 className="ax-title">{hub.title}</h2>
          <p>{connect[0]} {connect[1]}</p>
          <h2 className="ax-title">{morning.title[0]} {morning.title[1]}</h2>
          <div className="ax-events">
            {morning.events.map(([time, text]) => (
              <div key={time} className="ax-card ax-event"><span className="ax-lab">{time}</span><span>{text}</span></div>
            ))}
          </div>
          <p className="ax-count"><span className="ax-lab">{morning.counter}</span><span className="ax-digits">{morning.count}</span></p>
          <div className="ax-cta ax-cta-stack">{cta}</div>
        </div>
      </div>
    </section>
  );
}
