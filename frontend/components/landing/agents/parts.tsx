"use client";

// Pieces both versions of the "use it from your AI" section share: the Start free button, the plain stack (phones, narrow screens, reduced
// motion, and what screen readers read on desktop), Osmo's easing, and the player for the typed and faded pieces of a step.
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { clamp, seg, typeInto, vis } from "../journey/anim";
import { ASK, AX, CONNECT, HUB, MORNING, N, STEPS, pad, type Row } from "./content";
import { Tick } from "./icons";

export const sm = (t: number) => t * t * (3 - 2 * t);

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
export const osmo = bezier(0.625, 0.05, 0, 1);

/** the typed and faded pieces inside one step (anything with data-a / data-b) */
export type Block = { el: HTMLElement; a: number; b: number; ty: HTMLElement | null; text: string; tk: SVGPathElement | null };
export const collectBlocks = (root: HTMLElement): Block[] =>
  Array.from(root.querySelectorAll<HTMLElement>("[data-a]")).map((b) => {
    const ty = b.matches("[data-ty]") ? b : b.querySelector<HTMLElement>("[data-ty]");
    return { el: b, a: +b.dataset.a!, b: +b.dataset.b!, ty, text: ty?.dataset.text ?? "", tk: b.querySelector<SVGPathElement>("[data-tk]") };
  });
/** draw every piece of a step at its progress f (0 to 1): fade in at a, type from a to b, tick after b */
export function playBlocks(blocks: Block[], f: number) {
  for (const b of blocks) {
    const o = sm(seg(f, b.a - 0.004, b.a + 0.03));
    b.el.style.opacity = o.toFixed(3);
    b.el.style.transform = `translate3d(0,${((1 - o) * 6).toFixed(2)}px,0)`;
    vis(b.el, o > 0.01);
    if (b.ty) {
      const t = seg(f, b.a, b.b);
      typeInto(b.ty, b.text, t);
      b.ty.classList.toggle("typing", t > 0 && t < 1);
    }
    if (b.tk) b.tk.style.strokeDashoffset = clamp(1 - sm(seg(f, b.b, b.b + 0.04))).toFixed(3);
  }
}

export function StartButton({ className = "lp-btn" }: { className?: string }) {
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className={className}>{AX.button} <ArrowRight size={14} aria-hidden /></button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className={className}>{AX.button} <ArrowRight size={14} aria-hidden /></Link></Show>
    </>
  );
}

function RowEl({ r }: { r: Row }) {
  const who = r.who === "ai" ? "Your AI" : r.who === "you" ? "You" : "";
  return (
    <div className={`ax-row ${r.who ?? "name"}`}>
      <span className="w">{who}</span>
      <span className="t"><span>{r.text}</span>{r.tick && <Tick />}</span>
    </div>
  );
}

/** Phones, tablets, reduced motion: the finished story as a plain stack. On desktop it is what screen readers read. */
export function AgentsStack() {
  return (
    <div className="ax-stack">
      <div className="lp-container">
        <div className="ax-hdr">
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
                <div className="ax-rows">{CONNECT.rows.map((r) => <RowEl key={r.text} r={r} />)}</div>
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
                <div className="ax-rows">{ASK.rows.map((r) => <RowEl key={r.text} r={r} />)}</div>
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
  );
}
