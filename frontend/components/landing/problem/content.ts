// Words for the statement and the problem and fix scene (owner approved).

// `short`, `fixTitle`, `fixLine` and `chip` are DRAFT copy for the new problem/fix layouts: not approved by the owner yet.
export type Pair = { name: string; problem: string; fix: string; short: string; fixTitle: string; fixLine: string; chip: string };

export const HEADLINE = ["Real problems,", "practical fixes"];

export const PAIRS: Pair[] = [
  {
    name: "Wrong audience",
    problem: "Big follower counts, wrong people. Their followers aren't your buyers, so the post gets views and no signups.",
    fix: "We read what each creator posts and who watches them, then rank by fit with your product, not follower count.",
    short: "Big followings, wrong people. Views, but no signups.",
    fixTitle: "Ranked by fit, not followers",
    fixLine: "We read what each creator posts and who watches them.",
    chip: "Audience fit score",
  },
  {
    name: "Overpaying",
    problem: "The same post can cost $50 or $500. With nothing to compare against, you guess, and usually guess high.",
    fix: "A fair price for every creator, worked out from their real views. The AI negotiates toward it and never goes above your limit.",
    short: "The same post costs $50 or $500. You guess, usually high.",
    fixTitle: "A fair price for every creator",
    fixLine: "Worked out from real views. The AI never goes above your limit.",
    chip: "Your limit is the ceiling",
  },
  {
    name: "Wrong platforms",
    problem: "B2B buyers are on LinkedIn and X. Most influencer tools don't search either.",
    fix: "One search across YouTube, X, Instagram and LinkedIn, at the same time.",
    short: "B2B buyers are on LinkedIn and X. Most tools skip both.",
    fixTitle: "Search where buyers are",
    fixLine: "YouTube, X, Instagram and LinkedIn, all at once.",
    chip: "4 platforms, 1 search",
  },
  {
    name: "Ignored emails",
    problem: "Creators delete mass AI pitches as spam. Most outreach is never even read.",
    fix: "A few personal emails from your own Gmail, about their real posts. Nothing sends until you say so.",
    short: "Mass AI pitches get deleted. Most are never read.",
    fixTitle: "A few personal emails",
    fixLine: "From your own Gmail, about their real posts. Nothing sends until you say so.",
    chip: "You approve every send",
  },
  {
    name: "No idea what worked",
    problem: "The post goes up and you can't tell if it brought a single signup.",
    fix: "Views, clicks and signups per post, tracked every day, so you know who to book again.",
    short: "The post goes up. You can't tell if it brought a signup.",
    fixTitle: "See which post brought each signup",
    fixLine: "Views, clicks and signups per post, tracked every day.",
    chip: "Rebook the ones that worked",
  },
];

export const N = PAIRS.length;
export const pad = (n: number) => String(n).padStart(2, "0");

// The statement before the problem and fix scene (owner, Dec 2026): three lines and three icon pills. Draft words, approved by
// the owner as written. The last pill (signups) opens into the whole screen and becomes the dark page.
export type PillId = "views" | "likes" | "zero";
export type Token = string | { pill: PillId };
// The numbers are typed, and zero is a word (owner, Dec 2026). Next to each phrase the desktop scene sketches a short note in the hero's pen
// (see StatementNotes) that says what the number means: the people who saw the post were the wrong ones. DRAFT words, for the owner to change.
export const STATEMENT: Token[][] = [
  ["The", "post", "got", { pill: "views" }, "10K+", "views"],
  ["and", { pill: "likes" }, "2K+", "likes."],
  ["But", "it", "brought", { pill: "zero" }, "zero", "signups."],
];
// the sketched notes: `word` is the word each one is finished with, `anchor` what its arrow points at (a word, or "pill:N" for the Nth picture pill), and `text` its words (one to three)
export type NoteId = "views" | "zero";
export const NOTES: Record<NoteId, { word: string; anchor: string; text: string }> = {
  views: { word: "views", anchor: "pill:0", text: "wrong crowd" },
  zero: { word: "signups.", anchor: "pill:2", text: "not one click" },
};
// Each pill is a soft tinted gradient (an SVG, 3:2, so the pill and the full-screen copy crop it the same way) with a small flat icon
// on top (drawn in ./icons.tsx). `size` is the icon's square box as a share of the pill's height; `tone` is the icon's colour: a warm
// off-white on all three (owner, Dec 21: the darker step of each pill's own hue looked muddy), lifted by a soft shadow in icons.tsx.
const ICON_TONE = "#fbf8f1";
export const PILLS: Record<PillId, { src: string; pos: string; size: number; tone: string }> = {
  views: { src: "/landing/statement/views.svg", pos: "50% 50%", size: 72, tone: ICON_TONE },
  likes: { src: "/landing/statement/likes.svg", pos: "50% 50%", size: 62, tone: ICON_TONE },
  zero: { src: "/landing/statement/zero.svg", pos: "50% 50%", size: 66, tone: ICON_TONE },
};
