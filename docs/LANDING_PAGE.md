# Landing page: design notes

Code: `frontend/app/page.tsx`, `frontend/app/_landing/`. One hero, cloned from a reference design, then the words swapped. All words are in `content.ts` (chosen with the owner: headline, subline, side cards, badge, captions, three ring cards).

## How it is built
- A 1132×762 design canvas (the reference's own size, minus its frame) scaled to fit the screen and anchored to the bottom. Every position in `Hero.tsx` is a number measured from the reference. Spare room is used, not left empty: extra width pushes the side pieces out toward the screen edges (up to 240 design px each side), extra height goes above the headline, and the top bar always sits at the top of the screen.
- `ring.ts` is one 3D scene (three.js): thin, translucent, curved panels on an open arc around the portrait, with a picture behind them (page colour, faint far-side panels, two hairlines, her). Front panels refract that picture, so the hairlines and her hair show through the glass.
- Seven white glass cards, all about the product, left to right: Discover, Price, Reach, Negotiate, Track, Forecast, Pay (chip, title, one line). Two zigzag rows (agreed with the owner): row 1 is Discover high, Reach low, an opening over her eyes and nose, Track high, Pay low; row 2 starts half a card in under the joins: Price high, Negotiate low, Forecast high. Same size and gap for every card; the ring is seen slightly from below, which curves the rows into an arc. This exact layout was approved by the owner (Dec 2026): change it only on request. Portrait and cards are drawn at 90% (`SIZE` in `ring.ts`) for more room around them. All numbers are at the top of `ring.ts`.
- Her portrait is tilted back 15° and enlarged so the face lies wider, like the reference, giving the ring room.
- Motion: an entrance sequence (one easing, steady stagger), one slow sway shared by the whole ring and a small lean toward the pointer, and the two side cards drifting together. Nothing else moves.
- Phones: words stack in normal flow and the 3D scene is shown cropped to the ring and portrait.

## Lessons from earlier attempts (do not repeat)
1. Clone the reference first, then change words. Do not add or "improve" anything while cloning.
2. Panels must be thin, translucent and wide, like the reference: no thick bevels, no opaque cards, no clear refractive glass.
3. The ring is an open arc (about ±100°), not a full circle and not a scatter of front-facing cards.
4. Card text is small: a small chip, a short title, one line; the rest is empty glass.
5. Hairlines run behind the ring (inside the scene), are light grey and have no dots or loops.
6. Match the headline's width and the portrait's framing (head fills the ring, shoulders cropped at the bottom).
7. Ask before putting any new words on the page.
8. No outlines on panels, no pictures of people in panels, no empty filler panels, no dark cards, no frost (clear glass with blur), and no panel turned so far it can't be read.
9. Two zigzag rows (high, low, high, low), row 2 offset half a card under the joins. Not three rows, not a scatter, not a staircase. The face stays clear.
10. No empty bands at the sides or above the header on wide or tall screens.

## Portrait
`frontend/public/landing/hero-portrait.webp` (1045×2000, transparent). It came from a third-party design: use an image you own or have licensed before launch.

## Latest (Dec 2026)
- The ring turns a full 360° (about 45 s per turn) and can be dragged to spin. It carries three sets of the seven cards, and cards fade in early from the sides, so the front never looks empty while Discover is still crossing the middle. Only the front set keeps the opening over her face; the other two close it, so every set boundary gets an equal gap about twice the card gap (a full set is ~123°, so three sets with the opening would overlap).
- Fonts (superseded, see Type below): KMR Waldenburg Regular was the primary face for the headline, card titles, nav and buttons. The file sits in `frontend/public/landing/fonts/` and is git-ignored until it is licensed; without it the page falls back to DM Serif / Geist. Title follows the owner's reference: line 1 Waldenburg with a hairline stroke so it reads semi-bold; line 2 is a true serif italic (DM Serif Display Italic, already in the project), since Waldenburg has no italic or bold. Cards: Waldenburg title, slightly larger and tighter; Fragment Mono subline, tighter, darker for contrast over her hair, split into two even lines (no lone word); the glass behind the text is a little more frosted. Kalam Light for every sketched note (side notes 19px, corners 15px).
- Under the headline: Start free and See the demo buttons (the subline stays removed).
- Side cards became handwritten notes (`Hand.tsx`, Kalam Light), on one line and mirrored, each cycling through three short lines and drawing a looped pen arrow toward the ring. Both share one pen (`--lp-pen`, ink colour).
- Bottom corners are handwritten again, smaller than the side notes, in the same pen: "Made for solo founders and small teams." and "Less guessing, more signups."
- Headline: "Likes don’t pay. / Signups do." (both upright), then a one-line grey subtitle "ReachAI finds the creators who bring them.", then the buttons.
- Side notes (rotating): left "One brief. / Your best creators.", "Ranked by who / converts best.", "Know what to pay / before you pitch."; right "See which post / brought each signup.", "Rebook the ones / that worked.", "Every payment / in one place."
- Opening sequence: nothing shows until the portrait, ring and fonts are ready (2.5 s fallback). Then the stage fades in, the bar, the title line by line out of a light blur, subtitle, buttons, and finally the pen (notes, arrows, corners). One Apple-style ease-out for all of it; timings live in `T` in Hero.tsx.
- The two bottom-corner notes end with a double-scribble underline (out past the full stop, then a lower pass back), drawn after the words. Owner compared swoosh, marker, loop and zigzag and kept this one.
- The ring and portrait sit just below the middle of the screen (ring centre raised 44 design px); the title, subtitle and buttons moved up with them.
- Theme: light (warm cream) is the site default (`defaultTheme="light"` in app/layout.tsx); a round sun/moon button beside the nav's Start free switches. Dark is the same warm family turned down (charcoal #151411, cream ink #f3efe4), and the 3D scene repaints to match.
- Cards: no reflection map, no clearcoat/specular, no bevel. They are frosted glass only, so they no longer flash white when facing the viewer and have no bright rim.
- Design rules: every number below comes from `docs/DESIGN_PRINCIPLES.md` (researched composition, type and motion rules with sources). Read it before changing the hero or adding a section.
- Type (owner's decision, from their reference video): Satoshi everywhere (title, subtitle, buttons, menu, cards, /docs), loaded from Fontshare (free for commercial use) via a `<link>` in `app/page.tsx` and `app/docs/layout.tsx`; self-host before launch. Title is Satoshi Medium on both lines, set to the reference's measurements: 52 design px (cap height about 4.6% of the screen height), leading 1.08, tracking -0.054em. (84px at -0.035em was far too big and loose.) Handwriting stays Kalam Light. Superseded: PP Editorial New + Helvetica Neue (the local Editorial New files are deleted).
- Top bar: slim, 56px. Logo on the left edge; a menu button (Docs, Demo, Agents, Pricing in a small panel), the theme button and a small Start free on the right edge. Every outer piece (logo, notes, corners, Start free) sits on one 72px margin.
- Layout (owner's pick, "Portrait first"): headline top at 104 (48px of air under the bar), 24px to the subtitle, 24px to the buttons, portrait and ring moved down 24 so her hair starts about 32px below the buttons. Side notes are mirrored and level with the buttons; arrows hang from them into the ring; corners sit 72px from the bottom.
- Title load: both Editorial New cuts are preloaded and awaited before the intro starts, with `font-display: block`, so the title never rises in a fallback face and swaps (the flicker). Each title line's mask has room above and below (0.22em / 0.16em) so tall letters and descenders aren't clipped; lines start 135% down so they stay hidden.
- Dark theme lighting (owner's reference video, measured from a full-resolution frame): pure black, lit only along the top edge of the screen: a left glow ~9% in (9.4% white, ~12% wide, gone by ~19% down) and on the right a glow at ~82% plus a tall one at the far edge reaching ~27% down. It's a screen-blended `::after` layer over the whole hero, so it hugs the viewport edges at any width. Each title line gets a light-sweep gradient (grey ends, soft off-white middle).
- Title (owner's pick): "Likes don't pay, signups do." / "Find the creators who bring them." (about the reference's line lengths); the subtitle is removed. Both lines carry the light-sweep gradient in both themes (grey ends, ink middle). Buttons sit 32px under the title.
- Light theme top light: the paper is a touch brighter where light falls in from the top corners (desktop only), painted into the scene's backdrop so text is never washed out.
- Portrait (owner's new cut-out, `public/landing/hero-portrait-2.webp`, 1024x1536 RGBA from their PNG): head already tilted back, so no rotation; eyes sit in the ring's opening. To make her part of the design (owner picked all three):
  - Tonal blend: her greys are mapped onto the page palette (warm near-black to warm paper-white in light, black to the soft off-white ink in dark), so on black she merges with no edge.
  - Halftone: a fine print-style dot screen shows only in the deepest shadows (sweater, darkest hair).
  - Film grain: a static, very faint noise layer over the whole hero (multiply in light, screen in dark).
  - Depth: a few px of cursor parallax (she drifts against the cards; mouse only), a 2% settle-in zoom over 2.4s, slightly stronger card shadows onto her. Off under reduce motion.
  - Sharpness: a light unsharp mask once on load, high-quality smoothing, and no mipmaps on the backdrop texture (it is already painted at screen resolution).
- Ring (owner's pick): no automatic turning. It rests on its home frame (the front set, opening over her eyes). Visitors can grab and spin it; on release it glides and a critically damped spring settles it back on the nearest home frame in about 1.5s, stepped on real time so slow frames don't stretch it. Reduce motion also drops the short entrance spin.
- Colours (owner's pick, see `docs/DESIGN_PRINCIPLES.md` section 4): light is "Paper" `#f2f0ea` with ink `#141413` and subtitle `#666560`; dark is pure black `#000000` (matched to the owner's reference), surfaces `#141414`, with a soft warm off-white ink `#d6d3ca` (11.8:1), subtitle `#9a978f`, and a muted off-white button `#ccc9c0`. Card text in dark uses the same softened whites. The background switch is removed.
- Handwriting: 18px side notes, 16px corners, tilted -2°.
- Motion: one clock from the moment portrait, ring and fonts are ready. Portrait and ring fade/settle 0.9-1.1s (the ring's own entrance runs on the same start), title lines rise out of masks at 0.30/0.38s, subtitle 0.60, buttons 0.75, side notes 1.10/1.22 with arrows 0.55s after each, corners 1.70/1.78. One easing curve (ease-out-quint). Buttons: 1px hover lift, 0.98 press, hover only on hover devices. Reduce motion: MotionConfig reducedMotion="user", the pen strokes appear already drawn, the ring stands still (still draggable).
- Page width: 1280px max (owner's pick). The hero is capped there (`PAGE_MAX_W` in Hero.tsx) and scales inside it; wider windows just show more page background. Every section below must use `.lp-container` (max-width `--lp-max`, 72px side padding, 24px on phones) so its edges line up with the hero's logo, notes and corners.
- Desktop bands: title block on top; side notes level with the buttons (not with the headline), loop arrows down into the ring; bottom-corner notes at the same 72px margin from the bottom as from the sides.
- Phones and tablets: the scene box takes all the height left under the buttons and the crop grows to match (the picture now extends 360 design px below the canvas), so there is no empty band. Scale is capped at 1 so tablets show the whole ring instead of an oversized portrait.
- The portrait is not faded at the bottom: it stays fully visible as the centrepiece. It is ~12% larger and set higher so the ring meets her at eye level, and the backdrop is painted at screen resolution (up to 2.6× design px) so she stays sharp. The footer was removed.
- Pen colour and background were settled as ink + neutral; the preview toggles were removed.

## Light and dark sections (owner, Dec 2026)
- The landing page has no theme switch any more. Sections alternate: hero light, statement light, problem and fix dark, and so on. A dark section carries `.lp-dark` (landing.css), which holds the old dark-theme colours. The app's own theme never reaches the landing page: the hero always draws its 3D scene light (`dark: false`), and `.dark` rules were removed from landing.css. The app and /docs keep their theme switch.
- Hero title: plain ink. The light-sweep gradient was removed (owner: it looked bad on light).
- Hero loop arrows: small and quiet (scale 0.5–0.62), they point at the ring rather than reach it.

## Section 2: Statement, then problem and fix
Code: `frontend/components/landing/problem/StatementWheel.tsx`, words in `content.ts`. Chosen by the owner over pen story, stacked cards and eclipse (all removed). References: tyshahello.win, the owner's circles image, Wove's numbered arc and the owner's list video.
- One pinned, scrubbed scene on desktop. Light statement: "The post got [48.2k] views / and [3.1k] likes. / It brought [0] signups." lights up word by word while the pill numbers count up (illustrative numbers); a hairline foot carries "Why posts don't pay" and the plain sentence.
- The dark "0" pill grows until it fills the screen (a full-width `.lp-dark` layer whose clip-path starts on the pill), so the page turns dark.
- On black: the heading, the numbered arc (01–05, name beside the current one) and the two circles (problem: `--lp-paper` with a hairline; fix: `--lp-btn`).
- Scroll feel (owner, Dec 2026: "it shouldn't stop at each one, it should feel smooth like scroll"): no snapping. The timeline is scrubbed with about a second of smoothing (`scrub: 1`), each pair gets one screen of scrolling (the change takes under half of it, then the pair holds), and the arc turns continuously with the scroll like a dial instead of jumping. The statement also holds longer before the pill floods.
- How the words change is being compared (`CIRCLE_MODES`, `?circles=` or the localhost switcher). Words are split into spans in JSX (no SplitText, so nothing depends on fonts being loaded):
  - **Mask rise** (`lines`, default): each word rises out of its own mask; the new words start while the old ones leave, so the circle is never empty. The standard editorial reveal (GSAP SplitText masks).
  - **Blur focus** (`blur`): old words blur and lift away, new ones sharpen into place word by word (the Motion/Framer scroll word reveal).
  - **Flip** (`flip`): words turn over in 3D like a split-flap board (Codrops 3D scroll text).
  - **Iris** (`iris`): each pair is a full-circle layer that opens as a circle from the point where the circles touch, the same shape language as the pill flood (Codrops mask transitions).
  - Lesson: unmasked words (blur, flip) must wait until every old word has gone. The old and new texts differ in length, so their words sit in different places and overlap into a jumble otherwise.
  - Once the owner picks, keep that mode and delete the switcher.
- Bug fixed (Dec 2026): mask rise words stayed hidden after a change. When the page re-measured (resize, fonts; the timeline uses `invalidateOnRefresh` for the pill flood), GSAP re-read half-moved words and stacked a pixel offset on top of the percent one. Every tween in the scene is now a `fromTo` with complete states (`y` and `yPercent` both given) and `immediateRender: false` for later steps.
- The circles move too (owner: static circles looked dead):
  - **Orbit:** the fix circle travels around the problem circle with the scroll, from 38° below right (first pair) up to 10° (last pair), turning the same way as the arc and never over the problem text. One angle (`ORBIT` in the file) drives its position.
  - **Moving shade:** the overlap shadow follows the orbit (`--sx`, `--sy`), always on the side facing the problem circle.
  - **Progress ring:** a hairline ring around the problem circle fills one fifth per pair, like the dial in the owner's video.
  - **Breath:** at each change the problem circle dips to 96.5% and settles.
  - Considered and left out: free parallax drift and glint sweeps (too busy next to the orbit).
- Phones and reduced motion: no pin; the light statement, then the pairs as cards in a dark band.
