"use client";

// The landing page's footer (owner, Dec 21; reference 108.supply, then redesigned to match the rest of the page). Dark, exactly one
// screen tall, after the FAQ. It closes the page the way the hero opens it: the title centred, the two buttons under it, and the hero's
// pen on both sides (the same notes, writing themselves in once the footer is on screen, each with a looped arrow toward the title).
// The block sits a little below the middle of the space above the wordmark. At the foot: "ReachAI" as a field of dots across the
// whole width, alive under the cursor (dots.ts). A soft glow on the top edge behind the title, like every dark heading on the page.
// Phones: no pen; a tap sends a ripple through the dots. Reduced motion: still dots, the notes simply there.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HandNote, LoopArrow } from "@/app/_landing/Hand";
import { COPY } from "@/app/_landing/content";
import { ArrowRight, Play } from "lucide-react";
import { Show, SignUpButton } from "@clerk/nextjs";
import { FOOTER as F } from "./content";
import { createDots, type DotsHandle } from "./dots";
import "./footer.css";

function StartButton() {
  const inner = <>{F.primary} <ArrowRight size={13} /></>;
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className="lp-btn">{inner}</button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className="lp-btn">{inner}</Link></Show>
    </>
  );
}


export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);   // the pen writes once the title is on screen

  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current, box = mark.current, cv = canvas.current;
    if (!el || !box || !cv) return;
    let dots: DotsHandle | null = null;
    let started = false;
    // build the dots only when the footer comes near the screen: nothing of this runs while the page loads
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      const cs = getComputedStyle(el);
      dots = createDots(box, cv, el, {
        base: cs.getPropertyValue("--ft-dot").trim() || "rgba(214,211,202,0.16)",
        lit: cs.getPropertyValue("--ft-dot-lit").trim() || "#d6d3ca",
        accent: cs.getPropertyValue("--ft-dot-accent").trim() || "#f4f1ea",
      }, F.brand);
    }, { rootMargin: "100% 0px" });
    io.observe(el);
    return () => { io.disconnect(); dots?.dispose(); };
  }, []);

  return (
    <footer ref={ref} className="lp-dark ft">
      <div className="ft-glow" aria-hidden />
      <div className="ft-stage">
        <div ref={cta} className="lp-container ft-cta">
          {seen && (
            <div className="ft-pen" aria-hidden>
              <div className="ft-note ft-note-l lp-tilt"><HandNote notes={COPY.leftNotes} delay={0.35} /></div>
              <div className="ft-note ft-note-r lp-tilt"><HandNote notes={COPY.rightNotes} delay={0.5} /></div>
              <div className="ft-arrow ft-arrow-l"><LoopArrow x={0} y={0} scale={0.5} delay={1.35} /></div>
              <div className="ft-arrow ft-arrow-r"><LoopArrow x={0} y={0} scale={0.5} flip delay={1.5} /></div>
            </div>
          )}
          <h2 className="ft-title">{F.headline[0]}<br />{F.headline[1]}</h2>
          <p className="ft-sub">{F.sub}</p>
          <div className="ft-btns">
            <StartButton />
            <Link href="/demo" className="lp-btn lp-btn-ghost">
              <span className="ft-play" aria-hidden><Play size={7} fill="currentColor" /></span>
              {F.secondary}
            </Link>
          </div>
        </div>
      </div>

      <div className="ft-foot">
        <div ref={mark} className="ft-mark" aria-hidden><canvas ref={canvas} /></div>
      </div>
    </footer>
  );
}
