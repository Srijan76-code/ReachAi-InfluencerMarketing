# Use it from your AI: research and decisions (Dec 5, 2026)

What this section is for: a founder who has never heard of "MCP" should understand in one look that they can run ReachAI from the AI they already use, ask in one sentence, and press Send on drafts. Built from five independent research tracks (awards sites, Webflow and Framer templates and component marketplaces, how real products explain "use us from your AI", the words, the motion) and the owner's brief (`docs/plans/use-it-from-your-ai-redesign.md`).

## What the research agreed on
- **Show the sentence, not the protocol.** The best explainers (and the marketplace "agent hub" templates) show one typed prompt and the work that follows. Nobody non-technical is helped by the word "MCP", so it is not in the section.
- **A scrolling reel beats a static wheel.** Award-style sticky scenes that change the whole stage per step use a list that scrolls past a fixed marker. That is the owner's video, so the dial is a tick ring plus a line icon, and the step names scroll beside it.
- **Hub with no card.** "Any AI" is a chip with names on both sides joined by hairlines and one travelling pulse. No logos (we cannot show other companies' marks as if they endorsed us), no avatars, no card.
- **A transcript is the honest proof.** The Ask step is a short typed transcript. It states the credit cost and waits for a yes before searching, and ends with "Nothing is sent. You read it, then press Send." This matches `frontend/content/docs/mcp.mdx`.
- **Whole-background change per step** works when the four backgrounds are one family: a cone of light, side lights, a floor and horizon, then the moon.

## What the owner chose
- Title: **Use ReachAI from the AI you already use.**
- Backgrounds: one family of lights in greys.
- Dial: tick ring + line icon + scrolling list.
- Step words: **Connect / Any AI / Ask / Approve**.

## Content rules (checked against the MCP docs)
- Only YouTube search is live: the credit line says "This search covers YouTube and costs 1 credit."
- Drafts only. A scheduled run never sends, never agrees a price, never moves money.
- The example is the one Pingboard story: Tomás Reyes, Nia Okafor, Jonas Brandt. Fair prices of about $250, $230 and $150 are in `journey/content.ts`. "$500" means per post.
- Claude and ChatGPT apps need a few clicks in Settings. Claude Code, Codex, Cursor and VS Code can set themselves up from the pasted line.

## Where it lives
`frontend/components/landing/agents/` (`AgentsStory.tsx`, `content.ts`, `icons.tsx`, `agents.css`). The wire from the journey's road goes through `journey/Journey.tsx` (the `jn-drop` path) and lands on the lit "I" of "ReachAI" in the black title.
