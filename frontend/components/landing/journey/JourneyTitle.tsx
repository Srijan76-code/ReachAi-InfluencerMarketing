"use client";

// The giant title between the problem scene and the route (owner's pick, Dec 4: "cross over", from four options). A plain stone page that
// rises over the pinned dark scene like any page (no disc, no effect), then pins for a few screens while the two lines cross: "HOW IT"
// slides in from the left edge of the screen to just left of centre, "WORKS" from the right edge to just right of centre, and then they keep
// going and swap sides. Capitals, stacked tight so the lines just touch. When it lets go the route (Journey.tsx) rises in from below.
//
// Smoothness (owner: "super smooth, not laggy or springy"): this is a pure function of the scroll position, drawn in the same frame that
// Lenis moves the page (the GSAP ticker, after Lenis). There is no second ease on top of Lenis, and no overshoot in any curve.
// Desktop route only (JOURNEY_DESKTOP); phones and reduced motion get the plain heading from the list in Journey.tsx.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, lerp, seg } from "./anim";
import { JOURNEY } from "./content";
import { JOURNEY_DESKTOP } from "./JourneyHeader";
import "./journey.css";

const REST = 0.06;     // each line rests this far off centre, as a share of the screen width (line 1 left, line 2 right)
const ARRIVE = 0.6;    // the lines start to come in while the page is still rising: when its top edge is at 60% of the screen height
const PAD = 24;        // px of clear air past the screen edge, so the lines start fully out of sight
const outQuart = (t: number) => 1 - Math.pow(1 - t, 4);                                    // fast start, soft landing, no overshoot
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);  // the cross: slow, steady, slow

export function JourneyTitle() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const [a, b] = Array.from(el.querySelectorAll<HTMLElement>(".ln"));
        const wa = { v: 0 }, wb = { v: 0 };
        const measure = () => { wa.v = a.querySelector<HTMLElement>(".m")!.offsetWidth; wb.v = b.querySelector<HTMLElement>(".m")!.offsetWidth; };
        let last = -1;

        const render = (p: number) => {
          const vw = window.innerWidth, rest = REST * vw, c = vw / 2;
          const e1 = outQuart(seg(p, 0, 0.42)), e2 = outQuart(seg(p, 0.06, 0.48)), d = inOut(seg(p, 0.5, 0.95));
          // start fully off the screen (its far edge at the screen's edge), end just past the other side of centre
          const x1 = lerp(-(c + wa.v / 2 + PAD), -rest, e1) + lerp(0, 2 * rest, d);
          const x2 = lerp(c + wb.v / 2 + PAD, rest, e2) - lerp(0, 2 * rest, d);
          a.style.transform = `translate3d(${x1.toFixed(2)}px,0,0)`;
          b.style.transform = `translate3d(${x2.toFixed(2)}px,0,0)`;
        };

        const tick = () => {
          const r = el.getBoundingClientRect(), vh = window.innerHeight;
          const p = clamp((ARRIVE * vh - r.top) / (r.height - vh + ARRIVE * vh));
          if (p === last) return;
          last = p;
          render(p);
        };

        const ro = new ResizeObserver(() => { measure(); last = -1; tick(); });
        ro.observe(stage);
        document.fonts?.ready.then(() => { measure(); last = -1; tick(); });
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
