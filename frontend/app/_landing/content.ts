/* Every word on the hero, in one place. */

export const COPY = {
  brand: "ReachAI",
  nav: [
    { label: "Docs", href: "/docs" },
    { label: "Demo", href: "/demo" },
    { label: "Agents", href: "/docs/mcp" },
    { label: "Pricing", href: "/docs/pricing" },
  ],
  navCta: "Start free",
  headline: ["Likes don’t pay, signups do.", "Find the creators who bring them."],
  primary: "Start free",
  secondary: "See the demo",
  // handwritten notes: each writes itself, then every ~10s the next line replaces it
  leftNotes: [["One brief.", "Your best creators."], ["Ranked by who", "converts best."], ["Know what to pay", "before you pitch."]],
  rightNotes: [["See which post", "brought each signup."], ["Rebook the ones", "that worked."], ["Every payment", "in one place."]],
  proof: ["Made for solo founders", "and small teams."],
  tag: ["Less guessing,", "more signups."],
};

/** The seven cards on the ring, left to right (the product, step by step). */
export const CARDS = [
  { title: "Discover", sub: "Ranked by real fit." },
  { title: "Price", sub: "A fair range for each." },
  { title: "Reach", sub: "A pitch from their work." },
  { title: "Negotiate", sub: "Counters inside your limits." },
  { title: "Track", sub: "Posts found, views counted." },
  { title: "Forecast", sub: "Clicks and signups, ahead." },
  { title: "Pay", sub: "Paid and recorded." },
];

// the hero portrait: preloaded with the HTML (app/page.tsx) and drawn by the 3D scene (ring.ts)
export const PORTRAIT_URL = "/landing/hero-portrait-2.webp";
