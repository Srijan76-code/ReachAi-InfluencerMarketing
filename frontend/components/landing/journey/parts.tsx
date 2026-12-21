// Small shared pieces of the journey cards: photos, pills, the hand cursor, tick marks.
import type { ReactNode } from "react";
import type { Creator } from "./content";

export type Scene = (root: HTMLElement, m: number, t: number) => void;
/** one variant of one beat: its markup, how it plays, and the width of its card */
export type BeatVariant = { Card: () => ReactNode; scene: Scene; width: number; cursor?: boolean };

export const Check = ({ size = 12, w = 1.8 }: { size?: number; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2.5 6.3l2.4 2.4 4.6-5" />
  </svg>
);

export const Thumb = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
  </svg>
);

export const Hand = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden>
    <path
      d="M9 2.8a1.6 1.6 0 0 1 3.2 0v6.5l.5-.1a1.6 1.6 0 0 1 1.9 1.1 1.6 1.6 0 0 1 2.2.2 1.6 1.6 0 0 1 1.9 1l.2.1a1.7 1.7 0 0 1 1.4 1.7v3.2c0 3-2.1 5.5-5 5.5h-2.2c-1.6 0-3.1-.8-4-2.1l-3.7-5.3a1.5 1.5 0 0 1 2.3-1.9L9 13.3z"
      fill="#fff" stroke="#141413" strokeWidth="1.3" strokeLinejoin="round"
    />
    <path d="M12.7 12.2v3.4M15.4 11.8v3.8" stroke="#141413" strokeWidth="1" strokeLinecap="round" opacity=".55" />
  </svg>
);

export const Cursor = () => (
  <div className="jn-cursor" data-r="cur" aria-hidden>
    <Hand />
  </div>
);

/** round photo of a creator (decorative: the name is always next to it) */
export const Photo = ({ c, size = 40, className = "" }: { c: Creator; size?: number; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`jn-ph ${className}`} src={c.photo} alt="" loading="lazy" decoding="async" width={size} height={size} style={{ width: size, height: size }} draggable={false} />
);

export const Initials = ({ text, tone = "c1", size = 24 }: { text: string; tone?: string; size?: number }) => (
  <span className={`jn-av ${tone}`} style={{ width: size, height: size, fontSize: size <= 24 ? 10.5 : 12 }}>{text}</span>
);

export const Pill = ({ tone = "plain", children, ...rest }: { tone?: "plain" | "good" | "bad" | "warn"; children: ReactNode } & Record<string, unknown>) => (
  <span className={`jn-pill ${tone}`} {...rest}>{children}</span>
);
