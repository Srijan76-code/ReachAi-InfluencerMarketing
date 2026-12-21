/* Every word in the footer, in one place. The closing lines reuse copy the owner already approved on the hero. */
export const FOOTER = {
  brand: "ReachAI",
  headline: ["Less guessing,", "more signups."],
  sub: "Made for solo founders and small teams.",
  primary: "Start free",
  secondary: "See the demo",
  columns: [
    { title: "Product", links: [
      { label: "Demo", href: "/demo" },
      { label: "Pricing", href: "/docs/pricing" },
      { label: "How it works", href: "/docs/how-it-works" },
      { label: "Changelog", href: "/docs/changelog" },
    ] },
    { title: "Docs", links: [
      { label: "Getting started", href: "/docs/getting-started" },
      { label: "Use it from your AI", href: "/docs/mcp" },
      { label: "Tracking", href: "/docs/track" },
      { label: "FAQ", href: "/docs/faq" },
    ] },
    { title: "Legal", links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ] },
  ],
  copyright: "© 2026 ReachAI",
  top: "Back to top",
  // the bottom row over the dot wordmark (owner, Dec 21, after 108.supply). DRAFT words. "Your device" is filled in live.
  made: "Made for founders",
  device: "Your device",
  fonts: { label: "Fonts used", value: "Satoshi, Kalam" },
  // the faces that pop out of the cursor and bounce off the wordmark (heads.ts): the made-up example creators from the journey
  faces: ["/landing/avatars/a1.png", "/landing/avatars/a2.png", "/landing/avatars/a4.png"],
};
