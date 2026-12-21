"use client";

// The FAQ (owner, Dec 21; redesigned the same day to match the rest of the page). A dark section between the founder's journey and
// the footer, built from the page's own parts:
//   - the problem scene's header: a small uppercase label on the left, the "01 / 07" counter on the right, a soft glow on the top edge
//     behind the title (docs/DESIGN_PRINCIPLES.md §4)
//   - the hero's pen: a handwritten note beside the title with a looped arrow down into the list (written in once it scrolls into view)
//   - the problem scene's numerals: every question carries its number; the open one is raised onto a dark card (the page's squircle)
// One question open at a time, the first to begin with; the answer opens in place (a CSS grid row from 0fr to 1fr, no measuring).
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { HandNote, LoopArrow } from "@/app/_landing/Hand";
import { FAQ } from "./content";
import "./faq.css";

const pad = (n: number) => String(n).padStart(2, "0");

export function Faq() {
  const [open, setOpen] = useState(0);
  const [seen, setSeen] = useState(false);   // the pen writes once the title is on screen
  const head = useRef<HTMLDivElement>(null);
  const base = useId();
  const n = FAQ.items.length;

  useEffect(() => {
    const el = head.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="lp-dark fq" aria-labelledby={`${base}-t`}>
      <div className="fq-glow" aria-hidden />
      <div className="lp-container">
        <div className="fq-bar" aria-hidden>
          <span>{FAQ.eyebrow}</span>
          <span className="fq-count"><span>{pad(open < 0 ? 0 : open + 1)}</span><span className="fq-of">&nbsp;/ {pad(n)}</span></span>
        </div>

        <div ref={head} className="fq-head">
          <h2 id={`${base}-t`} className="fq-title">{FAQ.title[0]}<br />{FAQ.title[1]}</h2>
          <div className="fq-pen" aria-hidden>
            {seen && (
              <>
                <div className="lp-tilt"><HandNote notes={[FAQ.note]} delay={0.2} /></div>
                <LoopArrow x={36} y={62} scale={0.42} delay={0.2 + FAQ.note.join("").length * 0.055 + 0.2} />
              </>
            )}
          </div>
          <p className="fq-sub">
            {FAQ.sub}{" "}
            <Link href={FAQ.link.href} className="fq-link">{FAQ.link.label} <ArrowRight size={13} /></Link>
          </p>
        </div>

        <ul className="fq-list">
          {FAQ.items.map((it, i) => {
            const on = open === i;
            return (
              <li key={it.q} className="fq-item" data-open={on || undefined}>
                <h3 className="fq-q">
                  <button type="button" aria-expanded={on} aria-controls={`${base}-${i}`} id={`${base}-b${i}`} onClick={() => setOpen(on ? -1 : i)}>
                    <span className="fq-n" aria-hidden>{pad(i + 1)}</span>
                    <span className="fq-qt">{it.q}</span>
                    <span className="fq-icon" aria-hidden><span /></span>
                  </button>
                </h3>
                <div id={`${base}-${i}`} role="region" aria-labelledby={`${base}-b${i}`} className="fq-a" inert={!on}>
                  <div><p>{it.a}</p></div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
