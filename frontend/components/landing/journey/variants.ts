// TEMPORARY comparison switcher (owner asked to see every option, Dec 3 2026). Delete this file, Switcher.tsx and
// the variants that lose once the owner has picked. The URL carries the choice, e.g. /?reach=b&agree=b&track=c&cards=free
export type Reach = "a" | "b" | "c";
export type Agree = "a" | "b";
export type Track = "a" | "b" | "c";
export type Cards = "app" | "free" | "mix";
export type Variants = { reach: Reach; agree: Agree; track: Track; cards: Cards };
export type CardLook = "app" | "free";

export const DEFAULTS: Variants = { reach: "a", agree: "a", track: "a", cards: "app" };

export const OPTIONS = {
  reach: [["a", "A · From their video"], ["b", "B · Four channels"], ["c", "C · Three creators"]],
  agree: [["a", "A · Inbox + thread"], ["b", "B · One chat"]],
  track: [["a", "A · Scoreboard"], ["b", "B · Funnel"], ["c", "C · Close the loop"]],
  cards: [["app", "App window"], ["free", "Frameless"], ["mix", "Mix"]],
} as const;

const pick = <T extends string>(v: string | null, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);

export function readVariants(search: string): Variants {
  const q = new URLSearchParams(search);
  return {
    reach: pick(q.get("reach"), ["a", "b", "c"], DEFAULTS.reach),
    agree: pick(q.get("agree"), ["a", "b"], DEFAULTS.agree),
    track: pick(q.get("track"), ["a", "b", "c"], DEFAULTS.track),
    cards: pick(q.get("cards"), ["app", "free", "mix"], DEFAULTS.cards),
  };
}

export const variantKey = (v: Variants) => `${v.reach}${v.agree}${v.track}${v.cards}`;

/** the frame of each beat: Find, Reach out, Agree, Track */
export const lookOf = (v: Variants, beat: number): CardLook => (v.cards === "mix" ? (["app", "free", "app", "app"] as const)[beat] ?? "app" : v.cards);
