"use client";

// The giant title between the problem scene and the route (owner, Dec 5): a marquee. Both lines are an endless loop of the phrase
// "HOW IT WORKS", set huge and stacked tight. Line 1 runs left and line 2 runs right, and they only move while the page scrolls: scroll fast
// and they run fast, stop and they stop.
//
// It starts like this (owner, Dec 5): when the page's top edge reaches the bottom of the screen, line 1's "H" stands a little left of the
// centre (HOW_AT of the width from the left edge) and "HOW IT" runs right from there; line 2 is its mirror: the "S" of "WORKS" ends the same
// distance right of the centre and "WORKS" sits to the left of it. From there each line moves SPEED px for every px the page scrolls, wrapping round after one phrase so the loop never shows a join.
//
// No pin, no stick: the page is one screen tall and scrolls like any other. The position is a pure function of the scroll position, drawn in
// the same frame that Lenis moves the page (the GSAP ticker, after Lenis): no easing of its own and no second smoothing, so it can neither
// lag nor spring. The page before it hands over with a plain cut.
// Desktop route only (JOURNEY_DESKTOP); phones and reduced motion get the plain heading from the list in Journey.tsx.
import { Fragment, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { JOURNEY } from "./content";
import { JOURNEY_DESKTOP } from "./JourneyHeader";
import "./journey.css";

const TRACKING = 0.055;   // the title's letter spacing, em (it trails the last letter, so the ink is this much wider than the box)
const HOW_AT = 0.45;      // where line 1's H starts, as a share of the screen width from the left (0.5 is the centre); line 2 ends at 1 - HOW_AT
const SPEED = 0.35;       // px each line moves for every px of scroll
const COPIES = 5;         // phrases per line: enough to fill the screen at any point of the loop

export function JourneyTitle() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const [a, b] = Array.from(el.querySelectorAll<HTMLElement>(".ln"));
        let ink2 = 0, off2 = 0, period = 0;   // ink width of "WORKS", where "WORKS" starts in a phrase, and the length of one loop
        let last = NaN;

        const measure = () => {
          const fs = parseFloat(getComputedStyle(a).fontSize);
          const p1 = a.querySelectorAll<HTMLElement>(".ph"), p2 = b.querySelectorAll<HTMLElement>(".ph");
          ink2 = p2[0].querySelector<HTMLElement>(".w2")!.offsetWidth + TRACKING * fs;
          off2 = p2[0].querySelector<HTMLElement>(".w2")!.getBoundingClientRect().left - p2[0].getBoundingClientRect().left;
          period = p1[1].getBoundingClientRect().left - p1[0].getBoundingClientRect().left;
        };

        // s: px scrolled since the page entered. Line 1 starts with its second phrase's H at HOW_AT and runs left; line 2 starts with its
        // third phrase's S at 1 - HOW_AT and runs right. Each wraps after one phrase, and with five phrases a line always covers the screen.
        const render = (s: number) => {
          const vw = window.innerWidth, m = (((s * SPEED) % period) + period) % period;
          a.style.transform = `translate3d(${(vw * HOW_AT - period - m).toFixed(2)}px,0,0)`;
          b.style.transform = `translate3d(${(vw * (1 - HOW_AT) - ink2 - off2 - 2 * period + m).toFixed(2)}px,0,0)`;
        };

        const tick = () => {
          const s = Math.max(0, window.innerHeight - el.getBoundingClientRect().top);   // 0 as the page's top edge reaches the bottom of the screen
          if (s === last) return;
          last = s;
          render(s);
        };

        const refresh = () => { measure(); last = NaN; tick(); };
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
            <div key={i} className="ln">
              {Array.from({ length: COPIES }, (_, k) => (
                <Fragment key={k}>
                  <span className="ph"><span className="w1">{one}</span> <span className="w2">{two}</span></span>{" "}
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
