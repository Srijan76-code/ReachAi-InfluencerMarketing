// The journey's title block: the label and the two-line title, set huge and still (owner, Dec 4: no text animation).
// It is drawn twice, from this one piece of markup, so the two copies are the same pixels: inside the problem scene's opening
// disc (the disc uncovers it, problem/StatementWheel.tsx) and as the journey's own first step.
import { JOURNEY } from "./content";
import "./journey.css";

/** the screens where the journey is the animated route (the title step is only handed over between the two scenes there) */
export const JOURNEY_DESKTOP = "(min-width: 1180px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

/** where the title block starts in the journey's 1280 x 720 design space (the problem scene draws the same block at the same place) */
export const HDR_TOP = 212; // centres the two 148px lines on the 720px screen

/** how far each line travels in all, in the 1280 design space (about 6% of the width; owner, Dec 4: "slightly") */
const DRIFT = 77;

/** The scroll-linked drift of the title: the first line slides right and the second slides left. `f` runs 0 to 1 over the title's whole
 *  life (the disc opening, then the journey's title step), so both copies of the title call this with the same number and stay the same
 *  pixels. The lines are staggered at 0, line up at 0.5 and are staggered the other way at 1, which keeps them inside the screen. */
export const driftTitle = (hdr: HTMLElement, f: number) => {
  const d = (f - 0.5) * DRIFT;
  const [a, b] = Array.from(hdr.querySelectorAll<HTMLElement>("h2 > span"));
  if (a) a.style.transform = `translate3d(${d.toFixed(2)}px,0,0)`;
  if (b) b.style.transform = `translate3d(${(-d).toFixed(2)}px,0,0)`;
};

export const Header = ({ id }: { id?: string }) => (
  <div className="jn-hdr" data-r="hdr">
    <h2 id={id}>
      {JOURNEY.title.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </h2>
  </div>
);
