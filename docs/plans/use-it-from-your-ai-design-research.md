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
