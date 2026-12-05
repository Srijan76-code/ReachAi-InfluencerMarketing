"use client";

// The giant title between the problem scene and the route (owner, Dec 5). Both lines hold the whole phrase, "HOW IT WORKS", set huge and
// stacked tight, so each line runs past the screen edge and only part of it shows. The words start centred; as the page rises the lines slide
// apart (line 1's "HOW IT" to the left, line 2's "WORKS" to the right) and end 24.5% of the screen width either side of centre, so the
// phrases run off the edges.
//
// No pin, no stick (owner, Dec 5: "it should scroll normally, and if someone scrolls fast it should scroll fast"). The page is one screen
// tall and rises with the scroll like any other page. The slide is a straight line of the page's own pass across the screen: 0 when its top
// edge reaches the bottom of the screen, 1 when its bottom edge has left the top (owner, Dec 5: "continue until it is out of view"), so it is
// half way when the page fills the screen. It adds no scroll distance, so a fast scroll is a fast slide and a slow scroll a slow one.
// It is a pure function of the scroll position, drawn in the same frame that Lenis moves the page (the GSAP ticker, after Lenis): no easing
// of its own and no second smoothing, so it can neither lag nor spring. The page before it hands over with a plain cut.
// Desktop route only (JOURNEY_DESKTOP); phones and reduced motion get the plain heading from the list in Journey.tsx.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, lerp } from "./anim";
import { JOURNEY } from "./content";
import { JOURNEY_DESKTOP } from "./JourneyHeader";
import "./journey.css";

const TRACKING = 0.055;   // the title's letter spacing, em (it trails the last letter, so the ink is this much wider than the box)
const START = 0;          // where the visible words start: % of the screen width off centre (the owner's pick, Dec 5)
const END = -24.5;        // and where they end; the same for both lines, in opposite directions (negative: HOW IT left, WORKS right)

export function JourneyTitle() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const [a, b] = Array.from(el.querySelectorAll<HTMLElement>(".ln"));
        const first = a.querySelector<HTMLElement>(".w1")!;      // "HOW IT" on line 1
        const second = b.querySelector<HTMLElement>(".w2")!;     // "WORKS" on line 2
        let ink1 = 0, ink2 = 0, off2 = 0;                          // ink width of the visible word, and where "WORKS" starts inside line 2
        let last = -1;

        const measure = () => {
          const fs = parseFloat(getComputedStyle(a).fontSize);
          ink1 = first.offsetWidth + TRACKING * fs;
          ink2 = second.offsetWidth + TRACKING * fs;
          off2 = second.getBoundingClientRect().left - b.getBoundingClientRect().left;
        };

        // where the visible word's centre sits, as a share of the screen width off centre
        const render = (p: number) => {
          const vw = window.innerWidth, off = lerp(START, END, p) / 100;
          a.style.transform = `translate3d(${(vw * (0.5 + off) - ink1 / 2).toFixed(2)}px,0,0)`;
          b.style.transform = `translate3d(${(vw * (0.5 - off) - ink2 / 2 - off2).toFixed(2)}px,0,0)`;
        };

        const tick = () => {
          const vh = window.innerHeight;
          const p = clamp((vh - el.getBoundingClientRect().top) / (vh + el.offsetHeight));   // 0 as the page's top edge reaches the bottom of the screen, 1 as its bottom edge leaves the top
          if (p === last) return;
          last = p;
          render(p);
        };

        const refresh = () => { measure(); last = -1; tick(); };
        const ro = new ResizeObserver(refresh);
        ro.observe(el);
        document.fonts?.ready.then(refresh);
        measure();
        el.dataset.ready = "";
        gsap.ticker.add(tick);
        tick();

        return () => {
          gsap.ticker.remove(tick);
          ro.disconnect();
          delete el.dataset.ready;
          a.style.transform = b.style.transform = "";
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const [one, two] = JOURNEY.title;
  return (
    <section ref={root} aria-hidden className="jn jn-title">
      <div className="stage">
        <div className="stack">
          {[0, 1].map((i) => (
            <div key={i} className="ln"><span className="w1">{one}</span> <span className="w2">{two}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}
