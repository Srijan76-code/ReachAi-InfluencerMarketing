# Design principles for the ReachAI website

The rules every page and section of the public website follows: composition and spacing, type, and motion. Each rule has a number to use and a source. Where a number is our own judgement rather than a published rule, it says so.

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
- The page is 1280px max (`--lp-max`, `.lp-container`), with 12 columns and the same outer margin on every section. [Tailwind max-w-7xl](https://tailwindcss.com/docs/max-width) · [Carbon 2x grid](https://carbondesignsystem.com/elements/2x-grid/overview/)
- Everything aligns to shared edges. The logo, the left notes and the left corner note share one left edge, and Start free, the right notes and the right corner note share one right edge. [Apple HIG, Layout](https://developer.apple.com/design/human-interface-guidelines/layout)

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
  - At most one note per side at a time.
  - Use one style for all notes.
  - Keep the same distance from the image on both sides.

**Hero numbers (desktop, design px)**

| Gap | Value |
|---|---|
| Nav bar height | 64 (Apple uses 44–48) |
| Nav to headline | 96–128 |
| Headline to subtitle | 24 |
| Subtitle to buttons | 40 |
| Between the two buttons | 12 |
| Buttons to hero visual | 64–96 (at least twice the largest gap in the text group) |
| Notes to image edge | 32–48, equal on both sides |

---

## 2. Type

**One face, plus one accent face.** The owner picked these on 2026-12-01; they replace the earlier Editorial New + Helvetica Neue pair.
- **Satoshi** (Fontshare): everything, including title, subtitle, buttons, cards and docs. Titles use Medium 500 with tight tracking (−0.035em); text uses 400 and 500.
- **Kalam Light:** short handwritten notes only. It sits outside the hierarchy.

**Rules**
1. **Scale.** A hero has few levels, so use a large ratio (1.414–1.5) on desktop and a smaller one (1.2–1.25) on mobile, interpolated with `clamp()`. [Utopia](https://utopia.fyi/type/calculator/) · [Tim Brown, More meaningful typography](https://alistapart.com/article/more-meaningful-typography/)
2. **Judge headings by eye** after the scale, and keep to two or three heading levels. [Butterick, Headings](https://practicaltypography.com/headings.html)
3. **Large sans display type gets tight tracking.** Satoshi Medium at hero size uses −0.054em, measured from the owner's reference. Keep the hero compact rather than huge: its cap height is about 4.6% of the screen height.
4. **Line height.**
   - Display type: 0.95–1.05.
   - Body: 1.2–1.45.
   - Subtitle: 1.5.
   - [Butterick, Line spacing](https://practicaltypography.com/line-spacing.html)
5. **Tracking.**
   - Large Satoshi: about −0.05em.
   - Satoshi at 13px or below: +0.01 to +0.02em.
   - All-caps labels: +0.05 to +0.12em.
   - Never letterspace lowercase body text.
   - [Butterick, Letterspacing](https://practicaltypography.com/letterspacing.html)
6. **Measure.** A hero subtitle is at most about 52–56ch, which usually makes two lines. [Bringhurst via webtypography.net](https://webtypography.net/2.1.2) · [Butterick, Line length](https://practicaltypography.com/line-length.html)
7. **Contrast comes from size, space and light (the dark-mode sweep), not from more weights.** Use 400 and 500 only.
8. **Both title lines share size, weight and colour.**
9. **Colour.**
   - Secondary grey must pass WCAG AA (4.5:1 for normal text, 3:1 at 24px and above). On our cream, use about #6B6B6B and never lighter than #767676.
   - Keep the headline near-black in light mode.
   - Don't dim text to show it matters less; use size and space instead.
   - [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [NN/g, Low contrast](https://www.nngroup.com/articles/low-contrast/)
10. **Handwriting.** Use it only for short annotations, at 16px or more (about 1.0–1.1× body size), in the pen ink colour.

**Type scale (desktop 1280 / mobile 360)**

| Role | Face | Desktop | Mobile | Line height | Tracking |
|---|---|---|---|---|---|
| Hero, both lines | Satoshi 500 | 52 (cap ≈ 4.6% of screen height) | 30–40 | 1.08 | −0.054em |
| Section title | Satoshi 500 | 56 | 34 | 1.05 | −0.03em |
| Subtitle | Satoshi 400, grey | 18–20 | 16–17 | 1.5 | 0 |
| Nav, button | Satoshi 500 | 14–15 | 15 | 1.2 | +0.01em |
| Small label (caps) | Satoshi 500, grey | 11 | 11 | 1.3 | +0.08em |
| Handwritten note | Kalam Light | 18 | 16 | 1.25 | 0 |

---

## 3. Motion

**Durations**
- Keep most UI motion between 100 and 400ms: about 100ms for feedback and 200–300ms for surfaces.
- A one-off hero entrance can run 0.6–0.9s.
- [NN/g, Animation duration](https://www.nngroup.com/articles/animation-duration/) · [Emil Kowalski, Great animations](https://emilkowal.ski/ui/great-animations)

**Easing**
- Use one entrance curve everywhere: ease-out-quint, `cubic-bezier(0.23, 1, 0.32, 1)`. A single curve is what makes a sequence feel coordinated. [web.dev, Custom easing](https://web.dev/articles/custom-easing)

**Springs or tweens**
- Use springs for anything the user drives (hover, drag), with bounce between 0 and 0.15.
- Use tweens for the scripted intro.
- [motion.dev, Transitions](https://motion.dev/docs/react-transitions)

**Only animate `transform` and `opacity`** (plus SVG `pathLength` for the pen). The 3D ring keeps the main thread busy.

**One clock**
- Gate the intro on fonts, the portrait and the first WebGL frame, with a cap.
- Then run one sequence, with every element offset from the same start time.
- Overlap the steps, and make the main button usable within about 1.2s.
- [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)

**Order.** The hero visual leads, the text follows about 0.3s later, and the decoration comes last.

**Intro timeline (s)**

| Time (s) | What happens |
|---|---|
| 0.00 | Portrait and ring fade and settle (0.9–1.0s); the ring's spin ramps to cruise speed |
| 0.30 / 0.38 | Headline lines rise out of a mask (0.7s) |
| 0.60 | Subtitle (0.5s) |
| 0.75 / 0.81 | Buttons (0.4s) |
| 1.10 | Handwritten notes write themselves; each arrow draws about 0.15s after its note |
| 1.70 | Corner notes fade in |
| about 2.1 | Done |

**Scroll**
- Use native scroll with Motion `whileInView` (`once: true`, `amount: 0.3`) or CSS scroll-driven animations for reveals. [Chrome, Scroll-driven animations](https://developer.chrome.com/docs/css-ui/scroll-driven-animations)
- Add Lenis only for scrubbed sequences. It caps Safari at 60fps and turns itself off under reduced motion. [Lenis](https://github.com/darkroomengineering/lenis)
- Use at most one parallax layer, moving 10% or less *(our judgement)*.

**Libraries**
- **Motion (already installed):** the default.
- **GSAP:** free with all plugins since April 2025, under Webflow's licence. Add it only for SplitText or scrubbed pinning, and never alongside Motion for the same element. [gsap.com/licensing](https://gsap.com/licensing/)
- **Theatre.js:** avoid, because it's inactive.
- **Next.js view transitions:** avoid; they're still experimental.

**Reduced motion**
- Use `MotionConfig reducedMotion="user"`.
- Keep short crossfades and show the pen strokes already drawn.
- Remove staggers, path drawing and the ring's entrance spin.
- Any automatic motion longer than 5 seconds needs a pause control. Our ring no longer turns on its own, so it needs none.
- [motion.dev, Accessibility](https://motion.dev/docs/react-accessibility) · [web.dev, Motion](https://web.dev/learn/accessibility/motion)

**Micro-interactions**
- Premium: a 1–2px hover lift over 150–200ms, and a press scale of 0.97–0.98. Hover effects only apply on devices that hover (`@media (hover:hover)`).
- Gimmicky: magnetic buttons, cursor followers and bouncy overshoot.

---

## 4. Colour and themes

**Update (owner, Dec 2026):** the website no longer has a light/dark switch. Sections alternate light and dark instead (hero light, problem and fix dark, ...). Light sections use the light colours below; dark sections use the dark colours below, through the `.lp-dark` class.

**Light**
- Use a warm off-white page, never pure white, with near-black text.
- The secondary grey must pass AA, as in §2.
- In use (owner's pick): Paper `#f2f0ea`, ink `#141413` (16.2:1), subtitle `#666560` (5.1:1).

**Dark**
- **Background:** dark grey, not black. Material's baseline dark surface is `#121212`.
- **Text:** not pure white. Material sets high-emphasis text at 87% white, medium at 60% and disabled at 38%.
- **Depth:** surfaces that come forward get *lighter*, not darker.
- **Contrast:** we aim for about 12–14:1 on body text in dark mode, not 16+:1. Pure white on black glares and blurs for many readers.
- **Colour:** desaturate accent colours, and keep the main button a soft off-white rather than a bright one.
- Sources: [Material Design, Dark theme](https://m2.material.io/design/color/dark-theme.html) · [Apple HIG, Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- In use (owner's pick, overriding the dark-grey guideline above): pure black `#000000` like the owner's reference, surfaces `#141414`, lit by two soft top-corner glows (9.5% and 8% white). Text stays soft: ink `#d6d3ca` (about 14:1 on black), subtitle `#9a978f`, main button `#ccc9c0`. Bright whites are never used, because they sting on black.
- Atmosphere (dark only): two soft top-corner glows at 8–9.5% white, wide and shallow, nothing else; a light-sweep gradient on display type (grey ends, ink-coloured middle). Never add brightness above the ink colour.
- The 3D scene repaints its background from the same token, so the portrait always sits on the page colour.
