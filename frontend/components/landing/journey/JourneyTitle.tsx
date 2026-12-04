"use client";

// The giant title between the problem scene and the route (owner's pick, Dec 4). The pages simply follow each other in the normal scroll: no
// rise-over, no disc, no effect between them. The title starts as the owner drew it: "HOW IT" a little right of centre, "WORKS" a little left,
// so as the page scrolls in you see HOW IT first and then the rest. Then it pins and one slow scroll brings both lines to the centre, at a
// constant rate (a straight line from scroll to position: the same delay everywhere, no easing, nothing that can overshoot or spring), and holds
// there to be read. When it lets go the route (Journey.tsx) rises in from below.
//
// Smoothness: a pure function of the scroll position, drawn in the same frame that Lenis moves the page (the GSAP ticker, after Lenis). There
// is no second ease on top of Lenis.
// Desktop route only (JOURNEY_DESKTOP); phones and reduced motion get the plain heading from the list in Journey.tsx.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp } from "./anim";
import { JOURNEY } from "./content";
import { JOURNEY_DESKTOP } from "./JourneyHeader";
import "./journey.css";

const START = { a: 0.07, b: -0.055 }; // where the lines start, as a share of the screen width off centre: HOW IT right, WORKS left (the owner's picture)
const TRAVEL = 0.8;   // the lines are centred after this share of the pinned scroll; the rest is a hold

export function JourneyTitle() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const [a, b] = Array.from(el.querySelectorAll<HTMLElement>(".ln"));
        let last = -1;

        const render = (q: number) => {
          const vw = window.innerWidth, k = 1 - q;   // q: 0 at the start, 1 when centred; a straight line
          a.style.transform = `translate3d(${(START.a * vw * k).toFixed(2)}px,0,0)`;
          b.style.transform = `translate3d(${(START.b * vw * k).toFixed(2)}px,0,0)`;
        };

        const tick = () => {
          const r = el.getBoundingClientRect(), pinned = r.height - window.innerHeight;
          const q = clamp(-r.top / (pinned * TRAVEL));
          if (q === last) return;
          last = q;
          render(q);
        };

        const ro = new ResizeObserver(() => { last = -1; tick(); });
        ro.observe(stage);
        document.fonts?.ready.then(() => { last = -1; tick(); });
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

  return (
    <section ref={root} aria-hidden className="jn jn-title">
      <div data-stage className="stage">
        <div className="stack">
          {JOURNEY.title.map((line) => (
            <div key={line} className="ln"><span className="m"><span className="in">{line}</span></span></div>
          ))}
        </div>
      </div>
    </section>
  );
}
