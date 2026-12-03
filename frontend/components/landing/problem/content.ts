// Words for the statement and the problem and fix scene (owner approved).

export type Pair = { name: string; problem: string; fix: string };

export const HEADLINE = ["Real problems,", "practical fixes"];

export const PAIRS: Pair[] = [
  {
    name: "Wrong audience",
    problem: "Big follower counts, wrong people. Their followers aren't your buyers, so the post gets views and no signups.",
    fix: "We read what each creator posts and who watches them, then rank by fit with your product, not follower count.",
  },
  {
    name: "Overpaying",
    problem: "The same post can cost $50 or $500. With nothing to compare against, you guess, and usually guess high.",
    fix: "A fair price for every creator, worked out from their real views. The AI negotiates toward it and never goes above your limit.",
  },
  {
    name: "Wrong platforms",
    problem: "B2B buyers are on LinkedIn and X. Most influencer tools don't search either.",
    fix: "One search across YouTube, X, Instagram and LinkedIn, at the same time.",
  },
  {
    name: "Ignored emails",
    problem: "Creators delete mass AI pitches as spam. Most outreach is never even read.",
    fix: "A few personal emails from your own Gmail, about their real posts. Nothing sends until you say so.",
  },
  {
    name: "No idea what worked",
    problem: "The post goes up and you can't tell if it brought a single signup.",
    fix: "Views, clicks and signups per post, tracked every day, so you know who to book again.",
  },
];

export const N = PAIRS.length;
export const pad = (n: number) => String(n).padStart(2, "0");

// Statement before the problem and fix scene (owner asked for something catchier than the plain line,
// which now sits under it). Tokens: plain words, or a pill. The dark "zero" pill grows to fill the screen,
// turning the page dark for the problem and fix scene.
// Pill numbers are illustrative.
export type Token = string | { pill: "views" | "likes" | "zero"; value: string };
export const STATEMENT: Token[][] = [
  ["The", "post", "got", { pill: "views", value: "48.2k" }, "views"],
  ["and", { pill: "likes", value: "3.1k" }, "likes."],
  ["It", "brought", { pill: "zero", value: "0" }, "signups."],
];
export const STATEMENT_CAPTION = ["Why posts don't pay", "Five problems, five fixes"];
export const STATEMENT_TEXT = "Most influencer posts never bring a single signup. Here's why, and what we do about it.";
