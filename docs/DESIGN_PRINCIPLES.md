# Design principles for the ReachAI website

Superseded topics moved to docs/DESIGN_SYSTEM.md.

The researched rules behind the public website: composition and spacing, type, motion, colour. Each rule has a number and a source; where a number is our own judgement, it says so. The values actually in use (tokens, sizes, timings, components) are in `docs/DESIGN_SYSTEM.md`: this file is the "why", that one is the "what".

The goal is minimal and premium: few elements, generous space, one clock for motion.

---

## 1. Composition and spacing

**Grouping (proximity)**
1. Space inside a group is at most half the space between groups (1:2 or more). [NN/g, Proximity](https://www.nngroup.com/articles/gestalt-proximity/) · [Carbon, Spacing](https://carbondesignsystem.com/elements/spacing/overview/) *(1:2 is common practice, not a published number)*
2. Start with too much space, then take it away. Refactoring UI (Wathan & Schoger)
3. More empty space around an element makes it more important. Give the most space to the headline and the main button. [Carbon](https://carbondesignsystem.com/elements/spacing/overview/)
4. Use at most three sizes in a view, and make the most important thing the biggest. [NN/g, Principles of visual design](https://www.nngroup.com/articles/principles-visual-design/)

**Spacing scale.** Use an 8px base with 4px half steps, and let the steps grow geometrically. [Carbon tokens](https://carbondesignsystem.com/elements/spacing/overview/) · [Every Layout, Modular scale](https://every-layout.dev/rudiments/modular-scale/)

`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 160`

Use only these values for gaps, padding and margins.

**Grid**
- The page is 1280px max with the same outer margin on every section (values: DESIGN_SYSTEM §2.3 and §4.1). [Tailwind max-w-7xl](https://tailwindcss.com/docs/max-width) · [Carbon 2x grid](https://carbondesignsystem.com/elements/2x-grid/overview/)
- Everything aligns to shared edges. [Apple HIG, Layout](https://developer.apple.com/design/human-interface-guidelines/layout)

**Balance**
- Balance is visual weight, not exact mirroring. Symmetry reads calm and stable; asymmetry reads dynamic. [NN/g](https://www.nngroup.com/articles/principles-visual-design/)
- Our rule: the headline block and the portrait are always centred and symmetric. Any asymmetry goes only into the small annotations.

**Optical centre.** Put the main mass slightly above the geometric centre, because a block that is exactly centred looks like it sags. [Butterick, Page margins](https://practicaltypography.com/page-margins.html) *(5–8% of viewport height is our judgement)*

**Hero placement**
- The headline and the main button sit in the top half of the first screen. The first screen gets 57% of viewing time, and its top half gets most of that. [NN/g, Scrolling and attention](https://www.nngroup.com/articles/scrolling-and-attention/)
- The hero visual starts inside the first screen and may continue below it.

**Annotations around the centrepiece**
- Keep callouts short and similar in length and angle, and point them at the image from the empty space around it, never over it. [Bang Wong, Nature Methods: Labels and callouts](https://www.nature.com/articles/nmeth.2405)
- Our rules:
  - On the hero, at most one note per side at a time.
  - Use one style for all notes.
  - Keep the same distance from the image on both sides.

**Hero numbers.** The values in use (bar 56, title top 104, title to buttons 32, buttons 12 apart) are in DESIGN_SYSTEM §2.3. The researched ranges they came from: nav bar 44 to 64 (Apple 44 to 48); buttons to the hero visual at least twice the largest gap in the text group; notes 32 to 48 from the image edge, equal on both sides.

---

## 2. Type

**Faces.** Satoshi for everything, Kalam Light for short handwritten notes only (owner's pick, 2026-12-01; it replaced Editorial New + Helvetica Neue). Sizes, weights, tracking and line heights in use: DESIGN_SYSTEM §2.2.

**Rules**
1. **Scale.** Few levels, so use a large ratio (1.414 to 1.5) on desktop and a smaller one (1.2 to 1.25) on mobile, interpolated with `clamp()`. [Utopia](https://utopia.fyi/type/calculator/) · [Tim Brown, More meaningful typography](https://alistapart.com/article/more-meaningful-typography/)
2. **Judge headings by eye** after the scale, and keep to two or three heading levels. [Butterick, Headings](https://practicaltypography.com/headings.html)
3. **Large sans display type gets tight tracking** (about -0.03 to -0.055em). Keep display type compact rather than huge.
4. **Line height.**
   - Display type: 0.95 to 1.12.
   - Body: 1.2 to 1.45.
   - Secondary text: 1.5.
   - [Butterick, Line spacing](https://practicaltypography.com/line-spacing.html)
5. **Tracking.**
   - Satoshi at 13px or below: +0.01 to +0.02em.
   - All-caps labels: +0.05 to +0.12em.
   - Never letterspace lowercase body text.
   - [Butterick, Letterspacing](https://practicaltypography.com/letterspacing.html)
6. **Measure.** A subtitle is at most about 52 to 56ch. [Bringhurst via webtypography.net](https://webtypography.net/2.1.2) · [Butterick, Line length](https://practicaltypography.com/line-length.html)
7. **Contrast comes from size, space and light, not from more weights.** Use 400 and 500 (Satoshi has no 600).
8. **Both lines of a title share size, weight and colour.**
9. **Colour.**
   - Secondary grey must pass WCAG AA (4.5:1 for normal text, 3:1 at 24px and above).
   - Keep the headline near-black in light mode.
   - Don't dim text to show it matters less; use size and space instead.
   - [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [NN/g, Low contrast](https://www.nngroup.com/articles/low-contrast/)
10. **Handwriting.** Only for short annotations, at 16px or more, in the pen ink colour (rules: DESIGN_SYSTEM §3).

---

## 3. Motion

**Durations**
- Keep most UI motion between 100 and 400ms: about 100ms for feedback and 200 to 300ms for surfaces.
- A one-off hero entrance can run 0.6 to 0.9s.
- [NN/g, Animation duration](https://www.nngroup.com/articles/animation-duration/) · [Emil Kowalski, Great animations](https://emilkowal.ski/ui/great-animations)

**Easing**
- Use one entrance curve everywhere: ease-out-quint, `cubic-bezier(0.23, 1, 0.32, 1)`. A single curve is what makes a sequence feel coordinated. [web.dev, Custom easing](https://web.dev/articles/custom-easing)

**Springs or tweens**
- Use springs for anything the user drives (hover, drag), with bounce between 0 and 0.15.
- Use tweens for the scripted intro.
- [motion.dev, Transitions](https://motion.dev/docs/react-transitions)

**Only animate `transform`, `opacity` and `clip-path`** (plus SVG `pathLength` for the pen).

**One clock**
- Gate the intro on fonts, the portrait and the first WebGL frame, with a cap.
- Then run one sequence, with every element offset from the same start time (the timings in use are `T` in `Hero.tsx`; listed in DESIGN_SYSTEM §5.5).
- Overlap the steps, and make the main button usable within about 1.2s.
- For scroll scenes the same idea applies to the scroll: one smoothed value, every part a function of it (DESIGN_SYSTEM §5.1).
- [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)

**Order.** The hero visual leads, the text follows about 0.3s later, and the decoration comes last.

**Scroll**
- Plain reveals: native scroll with Motion `whileInView` (`once: true`, `amount: 0.3`) or CSS scroll-driven animations. [Chrome, Scroll-driven animations](https://developer.chrome.com/docs/css-ui/scroll-driven-animations)
- Scrubbed scenes: Lenis on the GSAP ticker (the landing page uses it throughout, off under reduced motion) and one clock per scene. [Lenis](https://github.com/darkroomengineering/lenis)
- Give moments that need reading extra scroll length that eases in and out (a dwell), never a stop.
- Use at most one parallax layer, moving 10% or less *(our judgement)*.

**Libraries**
- **Motion:** the hero entrance, the pen, hover and press.
- **GSAP + ScrollTrigger + Lenis:** scroll scenes. Free with all plugins since April 2025, under Webflow's licence. [gsap.com/licensing](https://gsap.com/licensing/) Don't use both libraries on the same element.
- **Theatre.js:** avoid, because it's inactive.
- **Next.js view transitions:** avoid; they're still experimental.

**Reduced motion**
- Use `MotionConfig reducedMotion="user"`.
- Keep short crossfades and show the pen strokes already drawn.
- Remove staggers, path drawing and the ring's entrance spin; no pinning.
- Any automatic motion longer than 5 seconds needs a pause control. Our ring no longer turns on its own, so it needs none.
- [motion.dev, Accessibility](https://motion.dev/docs/react-accessibility) · [web.dev, Motion](https://web.dev/learn/accessibility/motion)

**Micro-interactions**
- Premium: a 1 to 2px hover lift over 150 to 200ms, and a press scale of 0.97 to 0.98. Hover effects only apply on devices that hover (`@media (hover:hover)`).
- Gimmicky: magnetic buttons, cursor followers and bouncy overshoot. Any effect nobody asked for.

---

## 4. Colour and themes

The landing page has no light/dark switch. Sections alternate light and dark, and a dark section carries `.lp-dark`. The values in use are in DESIGN_SYSTEM §2.1.

**Light**
- Use a warm off-white page, never pure white, with near-black text.
- The secondary grey must pass AA, as in §2.

**Dark**
- **Researched baseline:** Material's dark surface is `#121212`, high-emphasis text 87% white. The owner overrode the background with pure black (matched to the owner's reference video). Everything else below still holds.
- **Text:** not pure white. Bright whites sting on black.
- **Depth:** surfaces that come forward get *lighter*, not darker.
- **Contrast:** aim for about 12 to 14:1 on body text, not 16+:1. Pure white on black glares and blurs for many readers.
- **Colour:** desaturate accent colours, and keep the main button a soft off-white rather than a bright one.
- **Atmosphere:** soft glows along the top edge, each centred on its own heading and no brighter than the ink colour. Nothing else.
- Sources: [Material Design, Dark theme](https://m2.material.io/design/color/dark-theme.html) · [Apple HIG, Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)

## Corners (owner, Dec 4: copy Apple's, same everywhere)
- Apple's corners are "continuous": the curvature eases in over a longer stretch than a circular `border-radius`, which jumps. Figma's corner smoothing (60%, the iOS value) reproduces them. Shared code: `frontend/components/landing/squircle.ts` (the corner maths, the same as the MIT `figma-squircle` package) and `squircle.css`.
- **Timeline** (SVG): every corner of the staircase is that smoothed corner (`cornerCW`, `cornerCCW`, radius 100, so it reaches 160 px along each edge).
- **Boxes** (cards, fields, rows): CSS `corner-shape: var(--sq)` with `--sq: superellipse(1.8)` (set on `.lp`). In `corner-shape` the radius is how far the corner reaches along the edge (the same 160 px idea), so use radii of about 1.4 times what a circular corner would take (card 28, row 16).
- **Circles and pills** stay circles and capsules (`999px`, `50%`): do not add `corner-shape` to them.
- **Browsers without `corner-shape`** (Safari, Firefox in 2026) keep the circular radius, except the journey cards: `SquircleFallback.tsx` draws the same outline with `figma-squircle` as a `clip-path` and redraws the hairline border along it. Open the page with `?sq=fallback` to test it in Chrome. Drop that file when Safari and Firefox ship `corner-shape`.
- A card that sits in a bend of the line takes the line's corner minus the gap on all four corners: line radius 100, gap 40, card corner radius 60, which reaches 96 px.
