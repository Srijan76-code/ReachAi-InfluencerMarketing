// The journey's title block: the label and the two-line title, set huge and still (owner, Dec 4: no text animation).
// It is drawn twice, from this one piece of markup, so the two copies are the same pixels: inside the problem scene's opening
// disc (the disc uncovers it, problem/StatementWheel.tsx) and as the journey's own first step.
import { JOURNEY } from "./content";
import "./journey.css";

/** the screens where the journey is the animated route (the title step is only handed over between the two scenes there) */
export const JOURNEY_DESKTOP = "(min-width: 1180px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

/** where the title block starts in the journey's 1280 x 720 design space (the problem scene draws the same block at the same place) */
export const HDR_TOP = 200;

export const Header = ({ id }: { id?: string }) => (
  <div className="jn-hdr" data-r="hdr">
    <div className="jn-eyebrow">{JOURNEY.label}</div>
    <h2 id={id}>
      {JOURNEY.title.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </h2>
  </div>
);
