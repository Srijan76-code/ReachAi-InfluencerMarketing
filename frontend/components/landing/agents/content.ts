// Words for the "use it from your AI" section. DRAFT COPY: the owner approves every line before it ships (docs/DESIGN_SYSTEM.md §1).
// Every name, number and time here is an EXAMPLE (one made-up story). What each chapter claims is checked against frontend/content/docs/mcp.mdx:
// agents write drafts, ReachAI checks them, the founder presses Send; a scheduled agent reads the inbox and drafts; nothing is agreed or paid alone.

export const AGENTS = {
  /** chapter 1: the giant word. Only its last letter lights up (owner's "simple" poster), the cable runs from it into the card */
  word: ["a", "l", "w", "a", "y", "s", " ", "o", "n"],
  connect: ["Paste one line into your agent.", "It connects itself."],
  connected: { label: "Connected", sub: "any agent" },

  /** chapter 2: three agents each side of the hub, top to bottom */
  hub: {
    name: "ReachAI",
    line: "Find · Price · Draft",
    title: "Bring your own agent.",
    left: ["Claude", "Codex", "VS Code"],
    right: ["ChatGPT", "Cursor", "Any agent"],
  },

  /** chapter 3: you type, send, the agent works, you get a draft to send yourself */
  ask: {
    who: "Your agent",
    prompt: "Find 10 fitness creators under $500",
    steps: ["Reading your site", "Searching creators", "Checking fair prices"],
    result: ["10 creators found", "Fit scores and fair prices ready"],
    draft: "Draft saved. You send it",
  },

  /** chapter 4: the morning, on the moon */
  morning: {
    title: ["Wake up to work,", "ready for your yes."],
    events: [
      ["02:14", "Reply from Maya read"],
      ["03:40", "Draft written for Leo"],
      ["06:02", "Follow-up drafted"],
    ],
    counter: "Drafts need your OK",
    count: 3,
    cta: "Start free",
  },
} as const;
