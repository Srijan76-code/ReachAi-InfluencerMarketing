"use client";

// The giant title between the problem scene and the route (owner, Dec 5). Both lines hold the whole phrase, "HOW IT WORKS", set huge and
// stacked tight, so each line runs past the screen edge and only part of it shows. It starts like the owner's picture: line 1 starts at
// 26% of the screen width, so "HOW IT" is whole and the start of "WORKS" peeks in at the right edge; line 2 starts so "WORKS" begins at 12.5%,
// whole, with only a sliver of "HOW IT" at the left edge. As the page scrolls the lines slide to the centre: line 1 until "HOW IT" is centred,
// line 2 until "WORKS" is centred.
//
// Motion: one steady slide from the moment the page pins to the moment it lets go. A straight line of scroll, no easing and no hold, so the
// speed is the same everywhere and nothing sits still or springs. It is a pure function of the scroll position, drawn in the same frame
// that Lenis moves the page (the GSAP ticker, after Lenis), with no second ease on top. The page before it hands over with a plain cut.
// Desktop route only (JOURNEY_DESKTOP); phones and reduced motion get the plain heading from the list in Journey.tsx.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, lerp } from "./anim";
import { JOURNEY } from "./content";
import { JOURNEY_DESKTOP } from "./JourneyHeader";
import "./journey.css";

const TRACKING = 0.055;   // the title's letter spacing, em (it trails the last letter, so the ink is this much wider than the box)
const START_A = 0.26;     // start: line 1's "HOW IT" begins this far across the screen (owner's picture)
const START_B = 0.125;    // start: line 2's "WORKS" begins this far across the screen

export function JourneyTitle() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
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

        const render = (p: number) => {
          const vw = window.innerWidth;
          a.style.transform = `translate3d(${lerp(START_A * vw, (vw - ink1) / 2, p).toFixed(2)}px,0,0)`;
          b.style.transform = `translate3d(${(lerp(START_B * vw, (vw - ink2) / 2, p) - off2).toFixed(2)}px,0,0)`;
        };

        const tick = () => {
          const r = el.getBoundingClientRect();
          const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));   // 0 when the page pins, 1 when it lets go
          if (p === last) return;
          last = p;
          render(p);
        };

        const refresh = () => { measure(); last = -1; tick(); };
        const ro = new ResizeObserver(refresh);
        ro.observe(stage);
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
      <div data-stage className="stage">
        <div className="stack">
          {[0, 1].map((i) => (
            <div key={i} className="ln"><span className="w1">{one}</span> <span className="w2">{two}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}
