"use client";

// The landing page's footer (owner, Dec 21: replaces "Use it from your AI"). Research: the closing call to action above the links
// (Linear, Resend, Raycast), a giant wordmark at the foot of the page (Resend, Vercel), and the curtain reveal (piccalilli.li,
// "sticky revealing footer"): the light page above is one sheet with rounded bottom corners that lifts off this dark footer, which
// waits underneath, pinned to the bottom of the screen. That lift is the hand-over from the journey: its road ends on Track and
// the sheet rolls up to show the black. Dark section, so it carries .lp-dark and one soft glow on the top edge behind the heading.
//
// Motion (only while it is being revealed, tied to the scroll): the content drifts up a little less than the page (parallax) and the
// wordmark rises into place last. Phones, short windows and reduced motion: a plain footer, no pin and no drift (footer.css).
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUp, Play } from "lucide-react";
import { Show, SignUpButton } from "@clerk/nextjs";
import { getLenis } from "@/lib/lenis-ref";
import { FOOTER as F } from "./content";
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

  // progress 0 → 1 while the footer is uncovered; written to --r, which footer.css turns into the drift
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = el.offsetHeight;
      const covered = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight); // px of page still below the screen
      const r = Math.min(1, Math.max(0, 1 - covered / h));
      el.style.setProperty("--r", r.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  // the wordmark is exactly as wide as the page's content column (the same left and right edges as the links above it)
  const markRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mark = markRef.current, inner = ref.current?.querySelector<HTMLElement>(".ft-inner");
    const word = mark?.querySelector("span");
    if (!mark || !inner || !word) return;
    // fit the letters' ink (not their box, which has side bearings) to the column, measured on a canvas at 100px
    const fit = () => {
      const cs = getComputedStyle(inner), ws = getComputedStyle(word);
      const left = inner.getBoundingClientRect().left + parseFloat(cs.paddingLeft) - mark.getBoundingClientRect().left;
      const target = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx || target <= 0) return;
      ctx.font = `${ws.fontWeight} 100px ${ws.fontFamily}`;
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "-5.5px"; // the -0.055em in footer.css
      const m = ctx.measureText(F.brand);
      const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      if (ink <= 0) return;
      const size = (100 * target) / ink;
      mark.style.fontSize = `${size}px`;
      word.style.marginLeft = `${left - parseFloat(getComputedStyle(word).paddingLeft) + (m.actualBoundingBoxLeft * size) / 100}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  const toTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={ref} className="lp-dark ft">
      <div className="ft-glow" aria-hidden />
      <div className="lp-container ft-inner">
        <div className="ft-cta">
          <h2 className="ft-title">{F.headline[0]}<br />{F.headline[1]}</h2>
          <div className="ft-side">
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

        <nav className="ft-cols" aria-label="Footer">
          {F.columns.map((c) => (
            <div key={c.title} className="ft-col">
              <p className="ft-h">{c.title}</p>
              <ul>{c.links.map((l) => <li key={l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
            </div>
          ))}
          <div className="ft-col ft-end">
            <p className="ft-h">{F.copyright}</p>
            <button type="button" className="ft-top" onClick={toTop}>{F.top} <ArrowUp size={13} /></button>
          </div>
        </nav>
      </div>

      <div ref={markRef} className="ft-mark" aria-hidden><span>{F.brand}</span></div>
    </footer>
  );
}
