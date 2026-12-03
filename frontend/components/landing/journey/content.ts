// Words and example data for the founder journey section (the section after the problem and fix scene).
// Title and the closing line were picked by the owner (Dec 2026). Every name and number in the cards is an
// EXAMPLE: one made-up story (Dana's product "Pingboard", three made-up creators) that stays the same in every
// card, with prices and signups that add up: agreed $980 (93% of the $1,050 fair total), 44 signups, $22.27 each.
// What each beat claims is checked against the product docs: nothing here says ReachAI sends or pays on its own.

export const JOURNEY = {
  label: "The whole campaign",
  title: "Know which creator brought each signup.",
  note: ["An example campaign.", "Names and numbers are made up."],
  intro: ["Follow one founder’s", "first campaign."],
  introSub: "One product, three creators.",
  end: ["Likes don’t pay.", "Now you know what did."],
  primary: "Start free",
  secondary: "See the demo",
  noMore: "No more:",
} as const;

export type BeatKey = "brief" | "find" | "price" | "reach" | "agree" | "track" | "pay" | "rebook";

export type Beat = {
  key: BeatKey;
  name: string;
  headline: string;
  text: string;
  /** what the founder no longer does (shown in handwriting, struck through) */
  no: string;
};

export const BEATS: Beat[] = [
  { key: "brief", name: "Brief", headline: "Paste your site. Skip the form.", text: "ReachAI reads your page and fills the brief. You add what it can’t know, like your budget.", no: "Writing a brief from scratch" },
  { key: "find", name: "Find", headline: "Ranked by fit, not followers.", text: "A shortlist in under a minute, each creator with a score and the reason they fit.", no: "Scrolling channels and guessing" },
  { key: "price", name: "Price", headline: "Know the number before you ask.", text: "A fair price range from their real views, so you never guess between $50 and $500.", no: "Guessing the price" },
  { key: "reach", name: "Reach", headline: "A personal email, about their video.", text: "Written from what they actually posted, checked, and sent from your own Gmail.", no: "Writing pitches and hunting emails" },
  { key: "agree", name: "Agree", headline: "Counters stay inside your limit.", text: "Your agent can counter, but only inside your limits. Agreeing is always your click.", no: "Haggling by email" },
  { key: "track", name: "Track", headline: "Every post, found and counted.", text: "Views, clicks and signups for each creator, checked every day.", no: "Pasting links and checking by hand" },
  { key: "pay", name: "Pay", headline: "See who you owe.", text: "Pay the way you agreed, then record it in one click.", no: "Tracking payments in a spreadsheet" },
  { key: "rebook", name: "Rebook", headline: "Book the ones that worked.", text: "Every creator gets a verdict, worked out in code: rebook, or skip next time.", no: "Deciding from a hunch" },
];

// ---- example data shown inside the cards (all made up) ----
export const BRIEF = {
  title: "New campaign",
  read: "Read your site",
  fields: [
    { value: "pingboard.dev", hint: "Product page" },
    { value: "Uptime alerts for indie developers", hint: "What it does" },
    { value: "$29 a month", hint: "Price" },
  ],
  needs: { value: "Add your budget", chip: "Needs you" },
  free: "Preview is free",
  button: "Find creators",
};

export const FIND = {
  title: "Ranked by fit",
  meta: "347 checked, 31 kept",
  rows: [
    { initials: "TR", name: "Tomás Reyes", why: "Ship It Sundays · builds SaaS side projects", score: 91 },
    { initials: "NO", name: "Nia Okafor", why: "Indie Stack · reviews developer tools", score: 86 },
    { initials: "JB", name: "Jonas Brandt", why: "Devlog Daily · solo founder diaries", score: 82 },
  ],
  label: "Strong buy",
};

export const PRICE = {
  name: "Tomás Reyes",
  views: "14,000 average views",
  caption: "Fair price, one video",
  low: "$210",
  high: "$290",
  mid: "$250",
  chips: ["About 780 clicks", "An estimate, not a quote"],
};

export const EMAIL = {
  title: "First email",
  passed: "Passed checks",
  to: "Tomás Reyes",
  subject: "Your 3am outage story, and Pingboard",
  body: "Hi Tomás, the 3am outage in episode 48 stuck with me. Pingboard texts you before your users notice. Open to a paid mention?",
  from: "From your Gmail",
  edit: "Edit",
};

export const THREAD = {
  name: "Tomás Reyes",
  cap: "Capped at $287",
  messages: [
    { who: "them", text: "My rate for a mention is $320.", by: "Tomás" },
    { who: "agent", text: "Could we do $240? Similar videos average 14k views.", by: "Your agent" },
    { who: "them", text: "I can do $270.", by: "Tomás" },
  ],
  note: "Only you can agree",
  button: "Agree $270",
};

export const TRACK = {
  channel: "Ship It Sundays",
  live: "Live 18 days",
  stats: [
    { value: "21.4k", label: "views" },
    { value: "640", label: "clicks" },
    { value: "19", label: "signups" },
  ],
  chip: "1.5× channel average",
  cost: "$14.21 per signup",
};

export const PAY = {
  title: "Payments",
  meta: "Recorded by you",
  rows: [
    { initials: "TR", name: "Tomás Reyes", detail: "Agreed $270 · PayPal", paid: "Paid Dec 12" },
    { initials: "JB", name: "Jonas Brandt", detail: "Agreed $150 · bank transfer", paid: "Paid Dec 14" },
    { initials: "NO", name: "Nia Okafor", detail: "Agreed $560 · PayPal", action: "Record payment" },
  ],
};

export const VERDICT = {
  title: "What worked",
  meta: "44 signups, $22.27 each",
  rows: [
    { initials: "JB", name: "Jonas Brandt", sub: "14 signups", cost: "$10.71", verdict: "Rebook", good: true },
    { initials: "TR", name: "Tomás Reyes", sub: "19 signups", cost: "$14.21", verdict: "Rebook", good: true },
    { initials: "NO", name: "Nia Okafor", sub: "11 signups, biggest channel", cost: "$50.91", verdict: "Skip next time", good: false },
  ],
};
