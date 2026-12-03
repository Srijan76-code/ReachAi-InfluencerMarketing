// The three glyphs on the statement pills (an eye, a heart, a person with a plus), drawn in a 24 x 24 box and filled in the pill's own
// darker hue: a flat, tonal icon (owner's pick, Dec 2026, from four styles that were compared live).
import type { PillId } from "./content";

const SHAPES: Record<PillId, React.ReactNode> = {
  views: <path fillRule="evenodd" d="M2 12C5 6.5 8.5 5 12 5s7 1.5 10 7c-3 5.5-6.5 7-10 7S5 17.5 2 12ZM12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 1 0 0-6.4Z" />,
  likes: <path d="M12 20.5C4 15 2.5 11 2.5 8.2A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 9.5 2C21.5 11 20 15 12 20.5Z" />,
  zero: (
    <>
      <circle cx="10" cy="8" r="3.6" />
      <path d="M3 20a7 7 0 0 1 14 0Z" />
      <path d="M18 10h2v2h2v2h-2v2h-2v-2h-2v-2h2Z" strokeLinejoin="round" />
    </>
  ),
};

export const Glyph = ({ id, tone }: { id: PillId; tone: string }) => <g fill={tone}>{SHAPES[id]}</g>;
