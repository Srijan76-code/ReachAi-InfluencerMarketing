// The journey's title as plain text: what screen readers read on desktop (the animated version is JourneyTitle.tsx) and the heading of the
// stacked list on phones, tablets and reduced motion.
import { JOURNEY } from "./content";
import "./journey.css";

/** the screens where the journey is the animated route */
export const JOURNEY_DESKTOP = "(min-width: 1180px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

export const Header = ({ id }: { id?: string }) => (
  <div className="jn-hdr">
    <h2 id={id}>
      {JOURNEY.title.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </h2>
  </div>
);
