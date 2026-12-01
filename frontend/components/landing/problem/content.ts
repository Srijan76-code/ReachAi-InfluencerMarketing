// Words for the problem and solution section, shared by all three directions (owner approved the pairs).
// `note` is the founder's own voice, written by hand in the pen direction.
// `proof` is a small example of the app doing the fix. It's labelled "Example" on the page: the numbers
// are illustrative, not a real customer's.

export type Pair = {
  name: string;
  note: string;
  problem: string;
  fix: string;
  proof: { title: string; lines: string[] };
};

export const HEADLINE = ["Real problems,", "practical fixes"];
export const BRIDGE = "Most influencer posts never bring a single signup. Here's why, and what we do about it.";
export const PEN_BRIDGE = ["You paid. It got views.", "Nobody signed up."];

export const PAIRS: Pair[] = [
  {
    name: "Wrong audience",
    note: "Big following, wrong buyers.",
    problem: "Big follower counts, wrong people. Their followers aren't your buyers, so the post gets views and no signups.",
    fix: "We read what each creator posts and who watches them, then rank by fit with your product, not follower count.",
    proof: { title: "Ranked by fit", lines: ["Reviews invoicing tools for freelancers", "Audience: small business owners"] },
  },
  {
    name: "Overpaying",
    note: "Paid $500 for a $50 post.",
    problem: "The same post can cost $50 or $500. With nothing to compare against, you guess, and usually guess high.",
    fix: "A fair price for every creator, worked out from their real views. The AI negotiates toward it and never goes above your limit.",
    proof: { title: "Fair price $180–$240", lines: ["They asked $500", "Counter sent: $220, under your $250 limit"] },
  },
  {
    name: "Wrong platforms",
    note: "My buyers aren't on Instagram.",
    problem: "B2B buyers are on LinkedIn and X. Most influencer tools don't search either.",
    fix: "One search across YouTube, X, Instagram and LinkedIn, at the same time.",
    proof: { title: "One search", lines: ["YouTube · X · Instagram · LinkedIn"] },
  },
  {
    name: "Ignored emails",
    note: "Sent the pitches. No replies.",
    problem: "Creators delete mass AI pitches as spam. Most outreach is never even read.",
    fix: "A few personal emails from your own Gmail, about their real posts. Nothing sends until you say so.",
    proof: { title: "From your Gmail", lines: ["Mentions their latest post", "Waiting for your OK"] },
  },
  {
    name: "No idea what worked",
    note: "Did that post bring anyone?",
    problem: "The post goes up and you can't tell if it brought a single signup.",
    fix: "Views, clicks and signups per post, tracked every day, so you know who to book again.",
    proof: { title: "Post 3 · last 7 days", lines: ["1,240 views · 38 clicks · 6 signups"] },
  },
];

export const N = PAIRS.length;
export const pad = (n: number) => String(n).padStart(2, "0");

// Statement before the problem and fix scene (owner asked for something catchier than the plain line,
// which now sits under it). Tokens: plain words, or a pill. The "zero" pill grows into the problem circle.
// Pill numbers are illustrative.
export type Token = string | { pill: "views" | "likes" | "zero"; value: string };
export const STATEMENT: Token[][] = [
  ["The", "post", "got", { pill: "views", value: "48.2k" }, "views"],
  ["and", { pill: "likes", value: "3.1k" }, "likes."],
  ["It", "brought", { pill: "zero", value: "0" }, "signups."],
];
export const STATEMENT_CAPTION = ["Why posts don't pay", "Five problems, five fixes"];
export const STATEMENT_TEXT = "Most influencer posts never bring a single signup. Here's why, and what we do about it.";
