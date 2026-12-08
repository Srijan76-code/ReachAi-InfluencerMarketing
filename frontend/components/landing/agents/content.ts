// Words for the "use it from your AI" section. Title, step names and wording picked by the owner (Dec 5, 2026) from the research in
// docs/plans/use-it-from-your-ai-research.md. Every name and number is the ONE made-up Pingboard story of the journey (journey/content.ts).
// What each step claims is checked against frontend/content/docs/mcp.mdx: agents write DRAFTS, ReachAI checks and saves them in the creator's
// chat tagged "agent", the founder presses Send, a search starts only after the agent has said its credit cost and the founder agrees,
// a scheduled run only writes drafts, nothing is agreed or paid by the AI alone. Only YouTube search is live today (1 credit).
import { JONAS, NIA, TOMAS } from "../journey/content";

export const AX = {
  label: "Works with your AI",
  /** the giant title on the black runway; the wire plugs into the last I of the first line (the I of "ReachAI") */
  title: ["Use ReachAI from", "the AI you already use."],
  /** top left of the pinned scene, under the label */
  sub: "Ask in one sentence. It finds creators, checks prices and writes drafts. You press Send.",
  button: "Start free",
  /** one line under the stage on phones and for screen readers */
  alt: "How ReachAI works from your own AI. You connect once by pasting a line and signing in. It works with Claude, ChatGPT, Codex, Cursor, VS Code and similar. You ask in one sentence and your AI finds creators, checks fair prices and saves email drafts. Overnight it drafts replies. You approve and press Send.",
} as const;

export type StepKey = "connect" | "any" | "ask" | "approve";
export const STEPS: { key: StepKey; name: string; text: string }[] = [
  { key: "connect", name: "Connect", text: "Paste one line into your AI, then sign in." },
  { key: "any", name: "Any AI", text: "Keep the AI you already use: Claude, ChatGPT, Codex, Cursor, VS Code, or similar." },
  { key: "ask", name: "Ask", text: "Ask in one sentence. It reads your site, searches, checks prices and saves drafts." },
  { key: "approve", name: "Approve", text: "Overnight, your AI reads replies and drafts answers. In the morning, you approve." },
];
export const N = STEPS.length;
export const pad = (n: number) => String(n).padStart(2, "0");

/** who is talking in a transcript row */
export type Who = "you" | "ai";
export type Row = { who?: Who; text: string; tick?: boolean };

/** 1 · Connect: the line from the docs, typed big, then what your AI answers */
export const CONNECT = {
  prompt: "Set up ReachAI for me. Fetch https://reach-ai-influencer-marketing.vercel.app/llms.txt and follow it.",
  rows: [
    { who: "ai", text: "Adding ReachAI to your tools." },
    { who: "ai", text: "Open this link to sign in. Your code is BCDF-GHJK." },
    { who: "ai", text: "Approved. ReachAI is connected.", tick: true },
  ] as Row[],
  note: "In Claude Code, Codex, Cursor and VS Code, the line is all you need. In the Claude and ChatGPT apps, your AI shows you a few clicks.",
} as const;

/** 2 · Any AI: three each side of the ReachAI chip; `how` is the true half-line for how each one connects */
export const HUB = {
  chip: "ReachAI",
  left: [
    { name: "Claude", how: "A few clicks in Settings, or one line in Claude Code." },
    { name: "Codex", how: "Paste the line." },
    { name: "VS Code", how: "Paste the line." },
  ],
  right: [
    { name: "ChatGPT", how: "A few clicks in Settings." },
    { name: "Cursor", how: "Paste the line." },
    { name: "Any other AI", how: "Anything that supports MCP." },
  ],
  line: "Your account, your campaigns and your drafts are the same wherever you open them.",
} as const;

/** 3 · Ask: your sentence, then the transcript. The cost line uses the real credits today (YouTube only, 1 credit) */
export const ASK = {
  prompt: "Find 10 creators for my app, each under $500. It’s pingboard.dev.",
  rows: [
    { who: "ai", text: "Reading pingboard.dev. Pingboard: uptime alerts for indie developers, $29 a month.", tick: true },
    { who: "ai", text: "This search covers YouTube and costs 1 credit. Shall I start?" },
    { who: "you", text: "Yes." },
    { who: "ai", text: "Searching. 10 creators found, ranked by fit.", tick: true },
    { text: `${TOMAS.name}  ·  fit ${TOMAS.fit}  ·  fair price about $${TOMAS.fair}` },
    { text: `${NIA.name}  ·  fit ${NIA.fit}  ·  fair price about $${NIA.fair}` },
    { text: `${JONAS.name}  ·  fit ${JONAS.fit}  ·  fair price about $${JONAS.fair}` },
    { who: "ai", text: "Saved 3 first emails as drafts in each creator’s chat, marked “agent”.", tick: true },
  ] as Row[],
  end: "Nothing is sent. You read it, then press Send.",
} as const;

/** 4 · Approve: what a scheduled run did overnight (drafts only), then the counter */
export const MORNING = {
  head: "While you slept",
  events: [
    { time: "02:14", text: `${TOMAS.first} replied: “Let’s meet in the middle: $270 works for me.” Reply drafted.` },
    { time: "03:40", text: `${NIA.first} asked for $560 for two videos. Reply drafted.` },
    { time: "06:02", text: `${JONAS.first} hasn’t replied in 4 days. Follow-up drafted.` },
  ],
  counter: "Drafts need your OK",
  honest: "A scheduled run only writes drafts. It never sends.",
  close: "Your AI wrote them. You decide.",
} as const;

/** the four photos (docs/plans/use-it-from-your-ai-images.md): the hero's founder through one night and one morning, she sits in the right third */
export const PHOTOS = ["/landing/mcp/founder-1.webp", "/landing/mcp/founder-2.webp", "/landing/mcp/founder-3.webp", "/landing/mcp/founder-4.webp"] as const;

/** the sticky-steps version: a plain heading and one sentence per step */
export const STEP_COPY: { title: string; text: string }[] = [
  { title: "Connect your AI", text: "Paste one line into the AI you already use, then sign in. That is the whole setup." },
  { title: "Keep the AI you have", text: "Claude, ChatGPT, Codex, Cursor or VS Code. Your account and drafts are the same in each." },
  { title: "Ask in one sentence", text: "It reads your site, finds creators, checks a fair price for each and writes the first emails." },
  { title: "Approve in the morning", text: "Overnight it reads replies and drafts answers. Nothing is sent until you press Send." },
];

/** the small product moment for each step: what you would actually see in your AI. Every claim matches docs/mcp.mdx. */
export const MOMENT = {
  connect: { you: "Set up ReachAI for me.", ai: "Open the link and sign in with code BCDF-GHJK.", done: "ReachAI is connected" },
  any: { head: "Works in", names: ["Claude", "ChatGPT", "Codex", "Cursor", "VS Code", "Any app with MCP"] },
  ask: {
    you: "Find 10 creators under $500 for pingboard.dev",
    ai: "This search costs 1 credit. Start?",
    yes: "Yes",
    creators: [
      { name: TOMAS.name, img: "/landing/creators/tomas.png", fair: TOMAS.fair },
      { name: NIA.name, img: "/landing/creators/nia.png", fair: NIA.fair },
      { name: JONAS.name, img: "/landing/creators/jonas.png", fair: JONAS.fair },
    ],
    foot: "3 email drafts saved. Nothing sent.",
  },
  approve: {
    head: "While you slept",
    rows: [
      { name: TOMAS.first, img: "/landing/creators/tomas.png", what: "Reply drafted" },
      { name: NIA.first, img: "/landing/creators/nia.png", what: "Reply drafted" },
      { name: JONAS.first, img: "/landing/creators/jonas.png", what: "Follow-up drafted" },
    ],
    button: "Review 3 drafts",
  },
} as const;
