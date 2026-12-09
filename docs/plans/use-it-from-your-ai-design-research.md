# Use it from your AI: design research (Dec 8, 2026)

The owner judged both earlier versions "really very bad" and asked for proper research first: how to place minimal text on full-bleed
photos, Apple's method, composition rules, and the best scroll animations (Awwwards, Webflow, Framer, Codrops, GSAP, Osmo). Four searches
ran in parallel. This page keeps what they found and what we built from it. Code: `frontend/components/landing/agents/AgentsLab.tsx`.

## What went wrong before
- Text was centred over the photo or spread across corners. With the subject in the right third, centred text fights the picture.
- Four or five text elements per screen, four type sizes, chrome in every corner. Premium references stop at two or three.
- A big light card that sat empty while it typed; an oval and three columns in the other version.

## Rules we now follow (with sources)
**Composition**
- Asymmetric balance: the face (right third, on the phi line about 38% down) balanced by the words on the left third.
  Rule of thirds: https://www.uxdesigninstitute.com/blog/guide-to-the-rule-of-thirds-in-ux/ · phi grid: https://www.toptal.com/designers/ui/golden-ratio-in-design
- Lead room: the empty space between the words and her stays empty, at least a column wide. https://en.wikipedia.org/wiki/Lead_room
- Proximity: headline and sentence close, the card further away, one shared left edge for everything.
  https://www.nngroup.com/articles/gestalt-proximity/
- Swiss grid: text in columns 2 to 6 of 12, the subject in 8 to 12, column 7 empty. Our left edge is 1/12 of the width (107 of 1280).

**Text on photos**
- Two or three text elements per screen plus at most one small UI fragment (Porsche, Bang & Olufsen, Arc'teryx, Superhuman).
  Superhuman is the closest match: a person photo, a short headline, one sentence, a real product fragment. https://superhuman.com
- A soft horizontal gradient only behind the words, fading out before the subject; never a flat overlay. Check contrast on the lightest
  photo. https://www.nngroup.com/articles/text-over-images/ · https://ishadeed.com/article/handling-text-over-image-css/ ·
  https://smashingmagazine.com/2023/08/designing-accessible-text-over-images-part1
- Headline in white at about 95%, sentence at about 72%. No colour on a black-and-white composition.
- The UI card is one real slice of the product: dark glass (about 60% black, 20px blur), a 1px light hairline, radius 14, about 340px
  wide, on the same left edge as the words.

**Apple's method** (apple.com product pages and compiled CSS, HIG typography)
- Headlines of 2 to 7 words, one supporting sentence of 12 to 20 words, about three sizes per scene, weights 400 and 600 only, tight
  negative tracking on large type. One idea per screen. https://developer.apple.com/design/human-interface-guidelines/typography
- Text never sits on the subject. Left-aligned beside a visual, centred only for openers (our intro).
- The UI fragment arrives after the headline, is the only thing moving at that moment, and holds still long enough to read.
- Motion is scrubbed by scroll and runs backwards; deliberate holds are "the most important and least copied technique".

**Type and spacing we use**: headline 60 (two short lines), sentence 19 / 28, label and card 15, card details 13. Gaps grow down the stack:
16 (label to headline), 20 (headline to sentence), 32 (sentence to card).

## The four animations (the owner chose 2, Focus, on Dec 8)
All share the same intro (the wire from the road plugs into the middle of the centred title, the light spreads out) and the same layout.
Order inside a step: the photo first, then the label and the two headline lines (each rising out of its own mask), then the sentence,
then the card, which types its moment and holds.
1. **Pages**: the next photo rises over the last like a turned page (`clip-path: inset`), the old one drifts up 8% underneath. Editorial.
   Codrops clip-path demos: https://tympanus.net/codrops/demos/?tag=clip-path
2. **Focus**: the photos crossfade, the old one dims first so there is never a double image; the words pull into focus from a 10px blur.
   The calmest. https://tympanus.net/codrops/2024/04/23/blurry-text-reveal-on-scroll
3. **Stack**: each step is a whole card (photo and words) that slides up over the last, which sinks to 92% and darkens. Tactile.
   https://www.osmo.supply/resource/stacking-cards-parallax
4. **Push-in**: each photo slowly zooms from 120% to 100% while it shows; the words roll in place (the old line rolls up as the new one
   rolls in), and the card keeps its spot while its glass resizes and the inside changes. The most like a product film.

Rejected for this section: horizontal tracks (a vertical wire, poor reading), WebGL (cost for little gain), image sequences (no video),
SVG blinds and grids (busy), heavy parallax.

## Timing
One easing for the photos (Osmo's `cubic-bezier(.625, .05, 0, 1)`), an ease-out for the words. A photo move takes 0.46 screens; each step
then holds for about a screen; the card plays over 0.85 screens and then holds still. Only transform, opacity, clip-path and a small blur
move. Phones, narrow screens and reduced motion get the plain stack: photo on top fading into black, then the same words and card.

## Dec 8, after the owner's pick
- Kept **Focus** only; the other three modes and the switcher were removed.
- The product cards were all "a typed text box". Each step now has its own small designed animation (Moments.tsx): key caps and a
  connection line (Connect), a sliding app switcher over a panel that never changes (Any AI), a pressed search button with creators fanning
  out and prices counting up (Ask), notifications arriving under a rolling night clock (Approve). Only Ask types, because asking is typing.
- The journey's closing screen ("Likes don't pay. Now you know what did." with two buttons) was removed; the route ends on Track and the
  wire enters this section from the left, like every stair of the road. The intro now takes about twice as much scroll and holds.

## Dec 9: rebuilt around one window (owner: "still not award level")
Three research tracks ran in parallel: (1) how the best products present "use us from your AI / MCP", (2) what award juries reward in
multi-step scroll stories, (3) the best micro-interactions for each step. They agreed on the same diagnosis and fixes.

**What was wrong with the photo-led version**
- It broke the page's own language: the hero, problem/fix and journey each put a crafted product card at the centre with one graphic
  device; this section led with big photos and a 340px card at the side.
- Four identical chapters (label, headline, sentence, small card, photo). "Short beats compress, longer beats get more space" (The Spark,
  https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/).
- The photos dominated without carrying information; SaaS sites are moving to the real interface
  (https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples).
- Moving the page by itself is scroll-jacking (https://www.nngroup.com/articles/scrolljacking-101/) and needs a pause control
  (WCAG 2.2.2, https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

**What the best ones do**
- ONE object that keeps its place and changes state: Granola's single meeting window (https://www.granola.ai/), Zapier MCP's pinned
  "same four steps in any AI agent" (https://zapier.com/mcp), Apple Intelligence's `pin-center` media with captions
  (https://www.apple.com/apple-intelligence/), Family's "objects persist instead of being duplicated" (https://benji.org/family-values).
- Scroll picks the step; time plays the beats inside it (Zapier about 1.2 s a beat; Sentry MCP's self-playing chapters with a segmented
  bar, https://mcp.sentry.dev/; NRK, https://developer.chrome.com/blog/nrk-casestudy; Apple's timed galleries with Play/Pause).
- The install is one plain-English line you paste (Context7, https://context7.com/install; Zapier's "Install by following …/install.md").
  Our real line is the same: "Set up ReachAI for me. Fetch …/llms.txt and follow it." Nobody shows the short-code sign-in; we do.
- A tool call is one quiet line (Raycast, https://www.raycast.com/ai; Vercel AI Elements tool states,
  https://elements.ai-sdk.dev/components/tool); the human's yes is a visible press (Attio "You make the call", https://attio.com/).
- Wayfinding: a small rail of steps that fills (Inkwell, https://www.awwwards.com/inkwell-a-scroll-driven-narrative-for-ais-most-stealth-player.html).
- Motion craft (Emil Kowalski, https://emilkowal.ski/ui/7-practical-animation-tips; Apple WWDC23 springs,
  https://developer.apple.com/videos/play/wwdc2023/10158/): one ease-out for entrances, exits faster than entrances, 2 to 4px blur on
  swaps, stagger 40 to 80ms, rows arrive whole, a price lands just after its row, the status dot is the same element from "waiting" to
  "connected", the credit ticks exactly on the Allow press, hold finished states about 2.5s.

**What we built (Window.tsx, AgentsStory.tsx)**
- The wire intro is unchanged. Then one large window of "your AI" carries the story. Its title bar, composer and the ReachAI chip persist;
  one page of conversation per step: (1) the setup line is pasted and sent, the AI reads the steps, shows the code; an approval sheet rises
  with the same code, both underline together, Approve, "Connected", the chip lands in the title bar; (2) "What's waiting for me?" and one
  campaign card that never moves while a switcher in the title bar goes Claude, ChatGPT, Codex, Cursor, VS Code; (3) the sentence is typed
  once, "Search YouTube for creators? Uses 1 credit" waits for Allow, the credits tick 12 to 11 on the press, the card folds into one tool
  line, three creators arrive and their fair prices land, "3 drafts saved. Nothing sent."; (4) replies stack up overnight as the clock runs,
  in the morning "3 drafts need your OK", Send is pressed, "3 sent".
- Scroll picks the step (uneven: Connect 1.1, Any AI 0.8, Ask 1.2, Approve 1.3 screens; 6.4 with the intro, was 9.6); time plays it (5.4,
  6.4, 7.6, 8.0 s); scrolling on goes faster; going back up shows a step finished. A rail under the window fills per step and jumps on click.
- Built to compare, then decided: auto-advance (after a step had played and held 2.2s, and you had not scrolled for 2.5s, the page
  glided to the next step, with a pause button), and two layouts: A "Her night" (her photos stay behind, the window in the dark left
  half) and B "Centre stage" (no photos, the window centred on black, the words centred above, Apple's pin-centre).

**Owner's picks (Dec 9)**
- First A "Her night", then B "Centre stage" on the problem and fix page's black, glow and colours (the photos, `ambient.ts`, removed).
  The owner then found the colours inconsistent (the window was tinted per app) and the window-in-a-card structure generic, and asked
  for a better structure, fewer cards, and steps that run 1 to 4 by themselves as well as with the scroll. Two new layouts were built:
  "Index" (numbered list left, frameless conversation right, after Linear's and Stripe's sticky index) and "Thread" (one conversation
  growing in the middle). Picked: Index. Steps: a story position follows the scroll and is pushed on by the clock, so the page never
  moves for you.
- Auto-advance off, as the research advised: the steps still play by themselves, but the page never moves on its own. The pause button
  went with it (nothing moves the page, and each step's beats end and hold). The rail still scrolls to a step when clicked.
- The new chat lines (`CHAT` in `content.ts`) are approved as written.
