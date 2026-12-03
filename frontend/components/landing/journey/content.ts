// Words and example data for the founder journey section ("The whole campaign").
// Title and closing line were picked by the owner (Dec 2026). Every name and number in the cards is an EXAMPLE:
// one made-up story (Dana's product "Pingboard", three made-up creators) that stays the same in every card, with
// numbers that add up: agreed $150 + $270 + $560 = $980, 14 + 19 + 11 = 44 signups, $980 / 44 = $22.27 each.
// What each beat claims is checked against the product docs: ReachAI never sends a DM, never agrees a price on its
// own and never moves money; tracking works for YouTube posts only today; a results email is NOT built yet.

export const JOURNEY = {
  label: "The whole campaign",
  title: "Know which creator brought each signup.",
  note: "An example campaign. Names and numbers are made up.",
  end: "Likes don’t pay. Now you know what did.",
  primary: "Start free",
  secondary: "See the demo",
  noMore: "No more:",
} as const;

export type BeatKey = "find" | "reach" | "agree" | "track";

export type Beat = {
  key: BeatKey;
  /** the number shown big and faint behind the beat, and next to the name */
  n: number;
  name: string;
  /** one short line a founder gets at a glance */
  headline: string;
  /** one short sentence */
  text: string;
  /** what the founder no longer does (handwritten, struck through) */
  no: string;
};

export const BEATS: Beat[] = [
  { key: "find", n: 1, name: "Find", headline: "Paste your site. Get creators who fit.", text: "We read your page, then rank creators by how well they match your buyer.", no: "scrolling channels and guessing" },
  { key: "reach", n: 2, name: "Reach out", headline: "A personal message to each, written for you.", text: "From their real videos. Follow-ups run by themselves.", no: "writing pitches one by one" },
  { key: "agree", n: 3, name: "Agree", headline: "You say yes. Nothing is agreed without you.", text: "Counters stay inside your budget. You click Agree.", no: "haggling by email" },
  { key: "track", n: 4, name: "Track and rebook", headline: "See who actually brought signups.", text: "Every post is found and counted each day. You get a verdict per creator.", no: "pasting links and checking by hand" },
];

// ---- strings typed by the cards while you scroll (all made up) ----
export const TYPED = {
  url: "pingboard.dev",
  does: "Uptime alerts for indie developers",
  price: "$29 a month",
  budget: "$1,000",
  pitch1: "Hi Tomás, your 3am outage story hit home.",
  pitch2: "Pingboard pages you in seconds. Want to try it?",
} as const;
