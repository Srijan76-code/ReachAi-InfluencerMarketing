// The landing page's FAQ (owner, Dec 21: a dark section before the footer). DRAFT words for the owner to approve. Every answer is
// checked against what the product does today (frontend/content/docs/pricing.mdx, ROADMAP F3–F7); keep it that way when editing.
export const FAQ = {
  eyebrow: "FAQ",
  title: ["Questions,", "answered."],
  // the pen note beside the title, in the hero's hand (DRAFT)
  note: ["What founders", "ask us first."],
  sub: "Anything else is in the docs.",
  link: { label: "Read the docs", href: "/docs" },
  items: [
    {
      q: "Who is ReachAI for?",
      a: "Solo founders and small teams who want creator posts to bring signups, not just views and likes.",
    },
    {
      q: "Which platforms can it search?",
      a: "YouTube, X, Instagram and LinkedIn. One search can cover several of them at the same time, and you can pick which ones in your brief.",
    },
    {
      q: "How much does it cost?",
      a: "You start free with 5 welcome credits and 3 more every month. Only creator searches use credits: 1 for YouTube, 3 for X, 4 for Instagram and 8 for LinkedIn. Outreach, AI drafts, negotiation, sending and tracking are free.",
    },
    {
      q: "How is the fair price worked out?",
      a: "From each creator's real recent views, calculated in code, not guessed by an AI. When the AI negotiates for you, it never offers more than the limit you set.",
    },
    {
      q: "Will it email creators without asking me?",
      a: "No. Messages go out from your own Gmail, and nothing is sent until you approve it.",
    },
    {
      q: "How do I know which post brought signups?",
      a: "ReachAI tracks views, clicks and signups for every post, every day, so you can see who brought results and book them again.",
    },
    {
      q: "What if a search finds too few creators?",
      a: "If a search finds fewer than 10 creators, your credits come back automatically. The same happens if a search fails.",
    },
  ],
};
