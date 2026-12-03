import { siGmail } from "simple-icons";
import { PLATFORM_MARKS } from "@/lib/platformMarks";

// The four places a founder can send the message. Real brand marks (Simple Icons, CC0), all filled, all in one ink.
// Each one is cropped to its own ink box and then sized by hand so the four read as one optical size: the wide
// Gmail envelope is a little wider than it is tall, the square LinkedIn tile a little smaller than the round
// Instagram. They share one centre line and sit an equal gap apart (see reach.css).

export type ReachChannel = "email" | "instagram" | "x" | "linkedin";

type MarkSpec = { label: string; path: string; box: string; w: number; h: number };

export const REACH_CHANNELS: ReadonlyArray<{ key: ReachChannel; label: string }> = [
  { key: "email", label: "Gmail" },
  { key: "instagram", label: "Instagram" },
  { key: "x", label: "X" },
  { key: "linkedin", label: "LinkedIn" },
];

const SPEC: Record<ReachChannel, MarkSpec> = {
  email: { label: "Gmail", path: siGmail.path, box: "0 2 24 19", w: 20, h: 16 },
  instagram: { label: "Instagram", path: PLATFORM_MARKS.instagram, box: "0 0 24 24", w: 18, h: 18 },
  x: { label: "X", path: PLATFORM_MARKS.x, box: "0 1.1 24 21.8", w: 17, h: 15.5 },
  linkedin: { label: "LinkedIn", path: PLATFORM_MARKS.linkedin, box: "0 0 24 24", w: 17, h: 17 },
};

export function ReachMark({ channel }: { channel: ReachChannel }) {
  const s = SPEC[channel];
  return (
    <svg className="jn-mark" width={s.w} height={s.h} viewBox={s.box} fill="currentColor" role="img" aria-label={s.label}>
      <path d={s.path} />
    </svg>
  );
}
