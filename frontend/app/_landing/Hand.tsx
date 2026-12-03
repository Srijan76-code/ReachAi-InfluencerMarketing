"use client";

/* Everything that looks hand-made shares one pen: the same ink (--lp-pen), the same stroke weight, the same
   slightly doubled line (a firm stroke plus a faint second pass, like a real pen), and the same easing.
   - HandNote: writes itself in, line by line; with several lines it lifts away every ~10 s and writes the next.
   - LoopArrow: one stroke with a small loop, drawn once, ending in an open arrowhead. */

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const PER_CHAR = 0.055;                       // seconds of "writing" per character
const PEN_EASE = [0.45, 0.05, 0.55, 0.95] as const;

/* a quick double underline: one stroke out past the last letter, then a second, lower pass back that
   crosses it, like underlining twice in a hurry (owner's pick) */
const UNDER_OUT = "M0 3.6 C 22 2.6, 52 4.2, 100 2.2";
const UNDER_BACK = "M97 4.6 C 70 7.2, 38 5.4, 5 7.6";
function Underline({ delay }: { delay: number }) {
  const k = useReducedMotion() ? 0 : 1;        // reduce motion: show the stroke already drawn
  const stroke = (d: string, w: number, o: number, at: number, dur: number) => (
    <motion.path d={d} strokeWidth={w} opacity={o} vectorEffect="non-scaling-stroke"
      initial={{ pathLength: k ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: dur * k, delay: at * k, ease: PEN_EASE }} />
  );
  return (
    <svg className="absolute" style={{ left: "-3%", width: "110%", bottom: -8, height: 10, overflow: "visible" }} viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {stroke(UNDER_OUT, 1.3, 0.85, delay, 0.42)}
        {stroke(UNDER_BACK, 1.05, 0.7, delay + 0.4, 0.38)}
      </g>
    </svg>
  );
}

export function HandNote({ notes, delay = 0, every = 10, small = false, underline = false }: { notes: string[][]; delay?: number; every?: number; small?: boolean; underline?: boolean }) {
  const k = useReducedMotion() ? 0 : 1;        // reduce motion: the words are simply there
  const [i, setI] = useState(0);
  const [first, setFirst] = useState(true);

  useEffect(() => {
    if (notes.length < 2) return;
    const t = setInterval(() => { setFirst(false); setI((n) => (n + 1) % notes.length); }, every * 1000);
    return () => clearInterval(t);
  }, [notes.length, every]);

  const lines = notes[i];
  const start = first ? delay : 0.15;
  const d0 = lines[0].length * PER_CHAR;
  return (
    <div className={small ? "lp-hand lp-hand-sm" : "lp-hand"} aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={i} exit={{ opacity: 0, y: -4, filter: "blur(2px)", transition: { duration: 0.45 } }}>
          {lines.map((line, j) => (
            <motion.span
              key={j}
              className="lp-hand-line"
              initial={{ clipPath: k ? "inset(-40% 100% -40% -8%)" : "inset(-40% -20% -70% -8%)" }}
              animate={{ clipPath: "inset(-40% -20% -70% -8%)" }}
              transition={{ duration: line.length * PER_CHAR * k, delay: (start + (j ? d0 + 0.12 : 0)) * k, ease: PEN_EASE }}
            >
              {underline && j === lines.length - 1 ? (
                <span className="relative inline-block">{line}<Underline delay={start + (j ? d0 + 0.12 : 0) + line.length * PER_CHAR + 0.1} /></span>
              ) : line}
            </motion.span>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* a firm stroke and a faint second pass beside it */
function Pen({ d, delay, duration, width = 1.4 }: { d: string; delay: number; duration: number; width?: number }) {
  const k = useReducedMotion() ? 0 : 1;        // reduce motion: the arrow is simply drawn
  const from = k ? 0 : 1;
  return (
    <>
      <motion.path d={d} strokeWidth={width * 0.6} opacity={0.28} transform="translate(0.9 0.7)"
        initial={{ pathLength: from }} animate={{ pathLength: 1 }} transition={{ duration: duration * k, delay: (delay + 0.08) * k, ease: PEN_EASE }} />
      <motion.path d={d} strokeWidth={width} opacity={0.85}
        initial={{ pathLength: from }} animate={{ pathLength: 1 }} transition={{ duration: duration * k, delay: delay * k, ease: PEN_EASE }} />
    </>
  );
}

export const LOOP_STROKE = "M0 0 C -6 40, 10 70, 44 84 C 80 98, 92 70, 72 58 C 52 46, 40 78, 70 104 C 100 130, 150 150, 190 168";
export const LOOP_HEAD = "M176.6 168.6 L190 168 L181.6 157.6";

export function LoopArrow({ x, y, scale, flip = false, delay = 0 }: { x: number; y: number; scale: number; flip?: boolean; delay?: number }) {
  return (
    <svg className="absolute pointer-events-none" style={{ left: 0, top: 0, overflow: "visible", color: "var(--lp-pen)" }} width="1" height="1" aria-hidden="true">
      <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <Pen d={LOOP_STROKE} delay={delay} duration={0.8} width={1.4 / scale} />
        <Pen d={LOOP_HEAD} delay={delay + 0.76} duration={0.22} width={1.4 / scale} />
      </g>
    </svg>
  );
}

