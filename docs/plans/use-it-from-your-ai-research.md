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

## Dec 8 redesign: the layered slider
The owner replaced the dial-and-list stage with the **Osmo layered image slider** (osmo.supply/demo/layered-image-slider), in dark, minimal form. What was kept from the slider: one progress value drives every layer; the same easing (`cubic-bezier(.625, .05, 0, 1)`); images as full-bleed backgrounds that crossfade; big words that slide by a fixed step with the neighbours at 40%; text in front sliding a shorter way (different speeds). What changed: the progress comes from scroll (runs backwards, no timer, no arrows), there is no image card in front, and the first word is where the road's wire plugs in. The wire lands on the last letter of **Connect**; the power then runs back through the word. Images: `docs/plans/use-it-from-your-ai-images.md`.

## Dec 8, second pass: why the slider looked premium and ours did not
The owner's verdict on the first rebuild: the four screens and the studio images "look bad and don't go with the website". Compared side by side with Osmo's demo:
- **The photo is the design there.** Osmo's images have a real subject, mid-tones and depth. Ours were near-black empty studios (a beam, a floor, two lights), so the text had to carry everything.
- **One thing per screen there.** One centred title (about 64px) and one 4:5 card. Ours had a label, a 28px promise, a 168px word, two columns of transcript, a hub and a progress line: four type sizes and no clear centre.
- **Depth from two layers moving at different rates** (the card's image slides inside the card). Ours had flat text.
- **Microscopic, symmetric chrome** there. Ours had chrome in every corner.

What changed: the photos continue the hero's black-and-white founder (prompts in `use-it-from-your-ai-images.md`); version A keeps exactly the slider's structure (centred word, one light card whose panels slide by its width, a counter) and puts the product moment inside the card; everything else is one sentence. Version B follows the owner's sticky-steps video: a sticky oval photo in the middle, the steps scrolling past natively. The owner picks one.
