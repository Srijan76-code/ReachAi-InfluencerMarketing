"use client";

// The landing page's footer (owner, Dec 21: rebuilt after 108.supply's footer). Dark, after the FAQ, in the normal flow of the page
// (the old curtain reveal is gone: 108's footer simply scrolls in). Top: the closing call to action. Then the links, set large. At the
// foot: "ReachAI" as a field of dots across the whole width, alive under the cursor (dots.ts), with the small print laid over its foot.
// Moving the mouse across the call to action makes creator faces pop out and bounce off the wordmark (heads.ts).
// Phones: the same, stacked; a tap sends a ripple through the dots and drops a face. Reduced motion: the dots are still, no faces.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, Play } from "lucide-react";
import { Show, SignUpButton } from "@clerk/nextjs";
import { getLenis } from "@/lib/lenis-ref";
import { FOOTER as F } from "./content";
import { createDots, type DotsHandle } from "./dots";
import { createHeads } from "./heads";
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

function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  if (/Mac/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  if (/Linux/.test(ua)) return "Linux";
  return "Browser";
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [device, setDevice] = useState("");

  useEffect(() => {
    const el = ref.current, box = mark.current, cv = canvas.current, zone = cta.current;
    if (!el || !box || !cv || !zone) return;
    let dots: DotsHandle | null = null;
    let stopHeads = () => {};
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
      stopHeads = createHeads(zone, F.faces, () => dots);
    }, { rootMargin: "100% 0px" });
    io.observe(el);
    return () => { io.disconnect(); dots?.dispose(); stopHeads(); };
  }, []);

  useEffect(() => {
    const set = () => setDevice(`${deviceName()} · ${window.innerWidth}×${window.innerHeight}`);
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  const toTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={ref} className="lp-dark ft">
      <div className="lp-container ft-inner">
        <div ref={cta} className="ft-cta">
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
        </nav>
      </div>

      <div className="ft-foot">
        <div ref={mark} className="ft-mark" aria-hidden><canvas ref={canvas} /></div>
        <div className="lp-container ft-meta">
          <div><p>{F.copyright}</p><p className="ft-dim">{F.made}</p></div>
          <div><p>{F.device}</p><p className="ft-dim" suppressHydrationWarning>{device || "\u00a0"}</p></div>
          <div className="ft-end">
            <div><p>{F.fonts.label}</p><p className="ft-dim">{F.fonts.value}</p></div>
            <button type="button" className="ft-top" onClick={toTop}>{F.top} <ArrowUp size={13} /></button>
          </div>
        </div>
      </div>
    </footer>
  );
}
