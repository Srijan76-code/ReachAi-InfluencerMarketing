// Words and example data for the founder journey section ("The whole campaign").
// Title and closing line were picked by the owner (Dec 2026). Every name and number in the cards is an EXAMPLE:
// one made-up story (Pingboard, three made-up creators) that stays the same in every card. The numbers add up:
// agreed $270 + $150 + $560 = $980, signups 19 + 14 + 11 = 44, $980 / 44 = $22.27 each.
// What each beat claims is checked against the product docs: ReachAI never sends a DM, never agrees a price on its own
// and never moves money; tracking works for YouTube posts only today; a results email is NOT built yet.

export const JOURNEY = {
  /** the giant title, in two lines so the first can drift right and the second left on scroll (owner, Dec 4); shown in capitals by the CSS */
  title: ["How it", "works"],
  end: "Likes don’t pay. Now you know what did.",
  /** the same sentence in its two halves: on the desktop route the road's wire drops between them (spine layout) */
  endParts: ["Likes don’t pay.", "Now you know what did."],
  primary: "Start free",
  secondary: "See the demo",
} as const;

export type BeatKey = "find" | "reach" | "agree" | "track";

export type Beat = {
  key: BeatKey;
  /** the number shown big and faint behind the beat (the beat has no other number label) */
  n: number;
  name: string;
  /** one short line a founder gets at a glance */
  headline: string;
  /** one short sentence */
  text: string;
  /** the handwritten line under the copy: what the founder is spared, in its own words */
  note: string;
};

export const BEATS: Beat[] = [
  { key: "find", n: 1, name: "Find", headline: "Get creators who fit.", text: "We read your page, then rank creators by how well they match your buyer.", note: "Never scroll channels and guess again." },
  { key: "reach", n: 2, name: "Reach out", headline: "A personal message for each creator.", text: "From their real videos. Follow-ups run by themselves.", note: "Forget writing pitches one by one." },
  { key: "agree", n: 3, name: "Agree", headline: "You say yes. Nothing is agreed without you.", text: "ReachAI reads each reply and drafts your move. You approve it.", note: "Say goodbye to haggling by email." },
  { key: "track", n: 4, name: "Track and rebook", headline: "See who actually brought signups.", text: "Posts are found and counted each day. Add one snippet to count signups.", note: "No more pasting links by hand." },
];

/** The three made-up creators. Photos and post stills are placeholders: replace the files, keep the names. */
export type CreatorKey = "tomas" | "nia" | "jonas";
export type Creator = {
  key: CreatorKey;
  name: string;
  first: string;
  initials: string;
  photo: string;
  post: string;
  /** what their video is about, for "written from their video" */
  postTitle: string;
  why: string;
  meta: string;
  fit: number;
  tags: { label: string; tone: "good" | "warn" | "plain" }[];
  /** the fair price ReachAI shows for this creator, about, in dollars (used by the "use it from your AI" scene) */
  fair: number;
  views: number;
  clicks: number;
  signups: number;
  paid: number;
  perSignup: number;
  verdict: "Rebook" | "Skip next time";
  verdictWhy: string;
};

export const CREATORS: Creator[] = [
  {
    key: "tomas", name: "Tomás Reyes", first: "Tomás", initials: "TR", photo: "/landing/creators/tomas.png", post: "/landing/creators/tomas-post.jpg",
    postTitle: "My 3am outage, and what I use now", why: "Makes videos for developers who build SaaS", meta: "YouTube · 182k subscribers · 4.1% engaged", fit: 91,
    tags: [{ label: "Strong buy", tone: "good" }, { label: "Trending", tone: "warn" }],
    fair: 250, views: 18900, clicks: 704, signups: 19, paid: 270, perSignup: 14.21, verdict: "Rebook", verdictWhy: "Most signups of the three",
  },
  {
    key: "nia", name: "Nia Okafor", first: "Nia", initials: "NO", photo: "/landing/creators/nia.png", post: "/landing/creators/nia-post.jpg",
    postTitle: "Five tools I'd pick again", why: "Reviews tools for solo founders and indie makers", meta: "YouTube · 240k subscribers · 3.4% engaged", fit: 86,
    tags: [{ label: "Good fit", tone: "plain" }],
    fair: 230, views: 41300, clicks: 530, signups: 11, paid: 560, perSignup: 50.91, verdict: "Skip next time", verdictWhy: "Most views, fewest signups",
  },
  {
    key: "jonas", name: "Jonas Brandt", first: "Jonas", initials: "JB", photo: "/landing/creators/jonas.png", post: "/landing/creators/jonas-post.jpg",
    postTitle: "Week 12: our uptime numbers", why: "Builds in public and shares weekly SaaS numbers", meta: "YouTube · 96k subscribers · 5.2% engaged", fit: 82,
    tags: [{ label: "Rising", tone: "good" }],
    fair: 150, views: 21400, clicks: 612, signups: 14, paid: 150, perSignup: 10.71, verdict: "Rebook", verdictWhy: "Cheapest signups",
  },
];

export const [TOMAS, NIA, JONAS] = CREATORS as [Creator, Creator, Creator];

/** the two teammates who look at the shared shortlist (initials only until real portraits exist) */
export const TEAM = [
  { key: "mk", initials: "MK", name: "Maya", role: "Co-founder", tone: "c1" },
  { key: "ls", initials: "LS", name: "Leo", role: "Marketing", tone: "c2" },
] as const;

export const SHARE = {
  link: "reachai.app/s/pingboard",
  comments: [
    { by: "mk", text: "Tomás is perfect. His viewers are our buyers." },
    { by: "ls", text: "Agree. Nia’s price looks high for what she sells." },
  ],
  decision: "Start with Tomás",
} as const;

// ---- strings typed by the cards while you scroll (all made up) ----
export const TYPED = {
  url: "pingboard.dev",
  product: "Pingboard",
  does: "Uptime alerts for indie developers",
  price: "$29 a month",
  budget: "1,000",
} as const;

/** Reach out: the one email, and the same ask shortened for each channel */
export const PITCH = {
  subject: "Your 3am outage video",
  pre: "Hi Tomás, ",
  quote: "your 3am outage story",
  post: " hit home. Pingboard pages you in seconds when a site goes down. Would you make a video about it? A free year is yours either way.",
  channels: {
    email: { label: "Email", note: "Sent from your Gmail", text: "Hi Tomás, your 3am outage story hit home. Pingboard pages you in seconds when a site goes down. Would you make a video about it? A free year is yours either way." },
    instagram: { label: "Instagram", note: "You send it", text: "Tomás, your 3am outage video hit home. We built Pingboard for exactly that. Want to make a video about it?" },
    x: { label: "X", note: "You send it", text: "Loved the 3am outage video, Tomás. Pingboard pages you in seconds. Want to try it, and maybe make a video?" },
    linkedin: { label: "LinkedIn", note: "You send it", text: "Hello Tomás, your outage video resonated with our team. Pingboard is built for that moment. Would you consider a sponsored video?" },
  },
  /** one line per creator for the three-in-one-pass variant, each written from that creator's video */
  each: [
    { by: "tomas", text: "Hi Tomás, your 3am outage story hit home." },
    { by: "nia", text: "Hi Nia, your “five tools I’d pick again” was spot on." },
    { by: "jonas", text: "Hi Jonas, week 12 of your uptime numbers is why I wrote." },
  ],
  followUp: "Follow-up in 4 days",
  autopilot: "Autopilot on",
} as const;

/** Agree: the real email thread, in natural sentences */
export const THREAD = {
  them1: "Thanks for the note! Pingboard looks great. For a dedicated video my rate is $320, with 30 days of usage rights.",
  read1: "Asks $320 · open to a counter",
  draft: "Thanks Tomás! Could we do $240 for one video with 30 days of usage?",
  draftNote: "Draft for you · inside your $287 limit",
  them2: "Let’s meet in the middle: $270 works for me.",
  read2: "Offers $270 · inside your limit",
  nia: "Can you do two videos for the same price? I’d need $560.",
  niaRead: "Asks $560 · two videos",
  jonasWait: "Sent Tuesday",
} as const;
