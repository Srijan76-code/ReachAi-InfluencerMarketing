"use client";

// The Start free button and the plain stack of the "use it from your AI" section (phones, narrow screens, reduced motion, and what
// screen readers read on desktop).
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { AX, INTRO, LAB, N, PHOTOS, pad } from "./content";
import { AiWindow } from "./Window";

export function StartButton({ className = "lp-btn" }: { className?: string }) {
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className={className}>{AX.button} <ArrowRight size={14} aria-hidden /></button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className={className}>{AX.button} <ArrowRight size={14} aria-hidden /></Link></Show>
    </>
  );
}

/** Phones, tablets, reduced motion: the finished story as a plain stack (photo on top, the words, then the window of your AI at
 *  the end of that step).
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
            <div className="win"><AiWindow only={i} /></div>
            {i === N - 1 && <div className="go"><StartButton /></div>}
          </div>
        </div>
      ))}
    </div>
  );
}
