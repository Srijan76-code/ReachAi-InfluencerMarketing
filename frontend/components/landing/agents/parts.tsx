"use client";

// Pieces both versions of the "use it from your AI" section share: the Start free button, the plain stack (phones, narrow screens, reduced
// motion, and what screen readers read on desktop), Osmo's easing, and the player for the typed and faded pieces of a step.
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { clamp, seg, typeInto, vis } from "../journey/anim";
import { AX, INTRO, LAB, N, PHOTOS, pad } from "./content";
import { Moment } from "./Moments";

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

/** Phones, tablets, reduced motion: the finished story as a plain stack (photo on top, words and the card under it).
 *  On desktop it is what screen readers read. */
export function AgentsStack() {
  return (
    <div className="ax-stack">
      <div className="ax-hdr">
        <h2 id="ax-title" className="ax-h">{INTRO.title.join(" ")}</h2>
        <p className="ax-ssub">{INTRO.sub}</p>
      </div>
      {LAB.map((st, i) => (
        <div key={st.label} className="ax-band">
          <div className="ph" style={{ backgroundImage: `url(${PHOTOS[i]})` }} aria-hidden />
          <div className="tx">
            <p className="no">{pad(i + 1)} {st.label}</p>
            <h3>{st.title.join(" ")}</h3>
            <p className="ds">{st.sub}</p>
            <div className="lab-card"><div className="cbg" /><div className="cin"><Moment k={i} /></div></div>
            {i === N - 1 && <div className="go"><StartButton /></div>}
          </div>
        </div>
      ))}
    </div>
  );
}
