// Words and photos for the "use it from your AI" section (owner's picks, Dec 21, 2026): the two giant sliding lines, then four
// full-screen photo slides that tell one night of a founder (evening, late, asleep, morning).
// What each line claims is checked against frontend/content/docs/mcp.mdx: the agent connects from one pasted line, searches only
// after the founder agrees, writes drafts, a scheduled run reads replies and drafts answers, and nothing is sent until the founder
// presses Send.

export const AX = {
  label: "Works with your AI",
  /** the two giant lines that slide in opposite directions as you scroll */
  lines: ["Use it", "From your AI"],
  button: "Start free",
  /** the glass cursor over the photos; a click opens sign-up */
  cursor: "Start",
} as const;

export type Slide = { step: string; title: string; text: string; media: string };

/** Stand-in photos for now. The owner makes the real ones from docs/plans/use-it-from-your-ai-photos.md and saves them as
 *  public/landing/mcp/evening.jpg, late.jpg, night.jpg and morning.jpg; then swap the paths here. */
export const SLIDES: Slide[] = [
  { step: "Connect", title: "Paste one line.", text: "Claude, ChatGPT or Cursor connects to ReachAI.", media: "/landing/mcp/connect.webp" },
  { step: "Ask", title: "Ask in one sentence.", text: "It finds creators and checks a fair price for each.", media: "/landing/mcp/ask.webp" },
  { step: "Overnight", title: "It works while you sleep.", text: "Replies read, answers drafted. Nothing sent.", media: "/landing/mcp/moon.webp" },
  { step: "Approve", title: "Approve over coffee.", text: "Read the drafts. Press Send.", media: "/landing/mcp/any-ai.webp" },
];
