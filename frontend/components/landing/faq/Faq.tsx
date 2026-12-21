"use client";

// The FAQ (owner, Dec 21): a dark section between the founder's journey and the footer. The light page above ends in its rounded sheet
// and this section starts tucked under its corners, so the journey hands over to the dark with the same edge the footer used to have.
// Left: the title, held in place while the list scrolls past (desktop). Right: one list of questions; each opens in place (a CSS grid
// row from 0fr to 1fr, so the height animates without measuring). One open at a time, the first open to begin with.
import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import { FAQ } from "./content";
import "./faq.css";

export function Faq() {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <section className="lp-dark fq" aria-labelledby={`${base}-t`}>
      <div className="fq-glow" aria-hidden />
      <div className="lp-container fq-grid">
        <div className="fq-head">
          <p className="fq-eyebrow">{FAQ.eyebrow}</p>
          <h2 id={`${base}-t`} className="fq-title">{FAQ.title[0]}<br />{FAQ.title[1]}</h2>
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
                    <span>{it.q}</span>
                    <span className="fq-icon" aria-hidden />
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
