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






/** the four photos (docs/plans/use-it-from-your-ai-images.md): the hero's founder through one night and one morning, she sits in the right third */
export const PHOTOS = ["/landing/mcp/founder-1.webp", "/landing/mcp/founder-2.webp", "/landing/mcp/founder-3.webp", "/landing/mcp/founder-4.webp"] as const;

/** Dec 8 redesign (docs/plans/use-it-from-your-ai-design-research.md): per step one short label, a two-line headline, one sentence and one
 *  small product card. Apple's density: 2 to 7 words of headline, one sentence of 12 to 20 words. Every claim matches docs/mcp.mdx. */
export const INTRO = { title: ["Use ReachAI from", "the AI you already use."], sub: AX.sub } as const;
export const LAB: { label: string; title: [string, string]; sub: string }[] = [
  { label: "Connect", title: ["Connect in", "one line."], sub: "Paste one line into the AI you already use, then sign in. That is the whole setup." },
  { label: "Any AI", title: ["Keep the AI", "you have."], sub: "Claude, ChatGPT, Codex, Cursor or VS Code. Your account and drafts are the same in each." },
  { label: "Ask", title: ["Ask in", "one sentence."], sub: "It reads your site, finds creators, checks a fair price for each and writes the first emails." },
  { label: "Approve", title: ["Approve", "over coffee."], sub: "Overnight it reads replies and drafts answers. Nothing is sent until you press Send." },
];

/** the small product moment for each step: what you would actually see in your AI. Every claim matches docs/mcp.mdx. */
export const MOMENT = {
  connect: { you: "Set up ReachAI for me.", ai: "Open the link and sign in with code BCDF‑GHJK.", done: "ReachAI is connected" },
  any: { head: "Works in", names: ["Claude", "ChatGPT", "Codex", "Cursor", "VS Code", "Any MCP app"] },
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
  },
} as const;
