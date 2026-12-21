# ReachAI website design system

How every section of the public website is built, so the next one looks and moves like the finished ones (hero, statement, problem and fix). The code is the truth: where this file and the code disagree, fix this file. History of how the landing page got here is in `docs/LANDING_PAGE.md`; researched rules with sources are in `docs/DESIGN_PRINCIPLES.md`; the GSAP toolkit is in `docs/ANIMATION_GUIDE.md`. The app pages (campaigns, creators, deals) use `docs/UI_GUIDE.md` instead.

Contents: 1 Principles, 2 Tokens, 3 Handwriting, 4 Layout, 5 Motion and scroll, 6 Section recipe, 7 Responsive, 8 Problems we hit, 9 File map, 10 Component inventory.

---

## 1. Principles in force

| Rule | What it means in practice |
|---|---|
| Ask before guessing UI | Any doubt on a design or UI choice: ask the owner with options (recommended first) and wait. Never reinterpret. Ask before adding words, assets, icon libraries or downloads. |
| No unrequested effects | No tilt, glow, parallax, cursor light, shimmer or bounce unless asked. Removed once for this reason: pointer tilt, cursor light, comet, chip counts. |
| Clone first | With a reference image or video: match positions, sizes, material and type exactly, measured not eyeballed. Change words only after the clone matches. |
| Freeze what is approved | After the owner approves a state, change only what they ask for. |
| Apple-designer audit | Every frontend change is audited before "done" (list in section 6). Real screenshots at 1440x900, 1280x720 and 390 wide, frames for anything that moves. |
| Fewer, better elements | Remove anything that does not earn its place: extra lines, rings, borders, decoration. Minimal beats busy. |
| One scroll pace | One unit of scroll is 34% of the screen height (`SCROLL_PER_UNIT`). Every beat is a whole number of units; important moments get a dwell (section 5), never a stop. |
| One clock per scene | Every moving part is a pure function of one smoothed scroll value, so it runs backwards. No timers fired at scroll thresholds. |
| New words need approval | Copy in the code is draft until the owner approves it. Mark draft copy in a comment. |
| Docs in step | User-visible change: update the public docs and changelog (`CLAUDE.md`). Design change: update this file and the roadmap in the same commit. |

---

## 2. Tokens

All landing tokens are CSS variables on `.lp` (light) and `.lp-dark` (dark section), in `frontend/app/_landing/landing.css`. Use the variable, never a literal. The landing page has no theme switch: sections alternate light and dark, and a dark section is a block with class `lp-dark`.

### 2.1 Colour

| Variable | Light (`.lp`) | Dark (`.lp-dark`) | Use |
|---|---|---|---|
| `--lp-bg` | `#eae6de` (stone) | `#000000` | Page and section background |
| `--lp-paper` | `#f9f8f4` | `#141414` | Surfaces that come forward (cards, menu, ghost button) |
| `--lp-ink` | `#141413` (14.8:1 on bg) | `#d6d3ca` (14.0:1) | Text, titles, ticks |
| `--lp-ink-sub` | `#666560` (4.7:1) | `#9a978f` (7.2:1) | Secondary text. The only grey for readable text |
| `--lp-ink-2` | `#8b8a87` (2.8:1) | `#8f8c85` (6.3:1) | Non-text marks only in light |
| `--lp-ink-3` | `#a3a29f` | `#6f6d68` (4.1:1) | Decorative marks only, never words |
| `--lp-line` | `rgba(14,14,15,.09)` | `rgba(214,211,202,.09)` | Hairlines |
| `--lp-line-strong` | `rgba(14,14,15,.18)` | `rgba(214,211,202,.18)` | Rings, ticks, dividers |
| `--lp-btn` / `--lp-btn-ink` | `#141413` / `#f6f4ef` | `#ccc9c0` / `#0a0a0a` | Primary button |
| `--lp-pen` | ink at 82% | ink at 72% | Handwriting and its arrows |

Rules:
- Dark is pure black, never dark grey. Whites stay soft: no `#fff` text (it stings on black). Surfaces come forward by getting lighter.
- Dark top-corner glows (`HEAD_GLOW` in `StatementWheel.tsx`): `radial-gradient(ellipse 50% 100% at 50% 0%, rgba(255,255,255,.085) 0%, .045 42%, .012 75%, 0 100%)`, a 230px tall box starting 60px above the heading, as wide as its heading plus 220px (left) or 200px (right). The glow is a child of the heading's own box (`HeadGlow`), so it can never drift off it. Never a screen-percentage ellipse.
- Literals still in the code (move to tokens when touched): picture frame `#0b0b0b` with `ring-white/9%`, row fill `white/3.5%`, avatar fill `#2a2926`, phone-fallback fix text `#3d3c38`, the fill layer `#000`, pill tones (section 2.6).
- Contrast: body text AA (4.5:1), 24px and above 3:1. Do not dim text to show it matters less; use size and space.

### 2.2 Type

Satoshi everywhere, self-hosted (Dec 21): Fontshare's variable file (weights 300 to 900, so 600 exists now) in `frontend/public/fonts/`, declared in `app/brand-fonts.css` and preloaded by `app/page.tsx`. Kalam Light (300) only for handwriting (`app/_landing/handFont.ts`, variable `--font-hand`).

| Role | Size | Weight | Line height | Tracking | Where |
|---|---|---|---|---|---|
| Hero title, desktop | 52 design px (scaled with the canvas) | 500 | 56 px | -0.054em | `.lp-serif`, `TITLE` in `Hero.tsx` |
| Hero title, phone | `clamp(28px, 8.4vw, 38px)` | 500 | 1.08 | -0.054em | `Hero.tsx` |
| Statement sentence | `clamp(34px, (min(100vw, 1280px) - 144px) / 13.8, 128px)` (longest line just fits) | 500 | 1.08 | -0.045em | `StatementScene` |
| Statement sentence, phone | `clamp(34px, 6.2vw, 92px)` | 500 | 1.12 | -0.045em | `Sentence` |
| Section title | `clamp(34px, 4.4vw, 56px)` | 500 | 1.05 | -0.03em | `Title` in `parts.tsx` |
| Arc number | 64px | 500, tabular | 1 | -0.04em | `StatementWheel` |
| Pair name | 16px | 500 | 24px | 0 | `StatementWheel` |
| Label, beat, count | 11px, uppercase | 500 | 1.3 | +0.08em | `Label` |
| Picture headline | `--d * 0.04` | 500 | 1.1 | -0.03em | `stage/Visuals.tsx` |
| Picture body | `max(11.5px, --d * 0.0215)` | 400 | 1.38 | 0 | `stage/Visuals.tsx` |
| Picture header | 9px, uppercase | 500 | 1.3 | +0.08 to 0.1em | `TINY` in `Visuals.tsx` |
| Button | 13.5px (small 12.5px) | 500 | n/a | +0.005em | `.lp-btn` |
| Logo | 16px | 600 (falls to 700) | n/a | -0.02em | `.lp-logo` |
| Handwriting | 18 / 16 / 28px | Kalam 300 | 24 / 21 / 34px | 0 | section 3 |

Rules: at most three sizes in a view; both lines of a title share size, weight and colour; large display type gets tight tracking, small caps labels get open tracking, never track lowercase body text; no gradient on titles (the light-sweep was removed); numbers in data use tabular figures.

### 2.3 Spacing

Scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. Gaps, padding and margins use these only. Inside a group at most half the space between groups. Fixed numbers in use:

| Name | Value | Where |
|---|---|---|
| Page max width `--lp-max` | 1280 | `.lp-container`, `PAGE_MAX_W` in `Hero.tsx` |
| Gutter, desktop / phone | 72 / 24 | `.lp-container`, `EDGE` in `Hero.tsx` |
| Top bar | 56 | `BAR` |
| Hero title top | 104 (48 under the bar) | `L.title` |
| Title to buttons | 32 | `L.cta` |
| Between the two buttons | 12 | `Hero.tsx` |
| Headings top offset (problem scene) | 60 | `StatementWheel` |
| Section padding on phone | 96 (128 from md) | `py-24 md:py-32` |
| Stack gap on phone | 48, label to title 16 | `gap-12`, `gap-4` |

### 2.4 Radii and shadows

| Thing | Radius |
|---|---|
| Buttons, icon buttons, pills | 999px |
| Menu panel / menu item | 16 / 10 |
| Product picture frame | 20 |
| Phone-fallback cards | 32 |

| Shadow | Value |
|---|---|
| `--lp-shadow` light | `0 22px 40px -22px rgba(30,30,40,.22), 0 4px 10px -6px rgba(30,30,40,.1)` |
| `--lp-shadow` dark | `0 26px 50px -24px rgba(0,0,0,.6)` |

### 2.5 Glass and surfaces

- Glass is frosted, never clear, with no glare, no clearcoat, no bright rim, no outlines (hero ring cards, `app/_landing/ring.ts`). Do not use glass PNG icons.
- Flat dark surfaces for product pictures: `#0b0b0b`, 1px hairline ring, no gradients, no inset highlight, no card inside a card.
- `.lp-icon-btn`: paper at 70% over the page with a hairline; background goes solid on hover (hover devices only).
- Film grain: hero only (`.lp-hero::before`, 7% multiply, 180px tile), masked out over the hero's foot (section 4.4).

### 2.6 Pills

Statement pills are `2.15em` wide, `0.82em` high, `999px` radius, `0.24em` right margin, vertical align `-0.08em`. Each is a soft tinted 3:2 SVG gradient (`public/landing/statement/*.svg`) with a flat tonal icon (`icons.tsx`) in a darker step of its own hue:

| Pill | Fill | Icon tone | Icon size (share of pill height) |
|---|---|---|---|
| views | sand | `#5f5139` | 72 |
| likes | sage | `#47563f` | 62 |
| zero | dark brown | `#bcae95` | 66 |

Values live in `PILLS` in `problem/content.ts`.

### 2.7 Controls

- Buttons are pills: `.lp-btn` 40px high, 20px side padding; `.lp-btn-sm` 32px; `.lp-btn-ghost` paper with hairline. Hover (hover devices only): 1px lift and the arrow moves 2px, 180ms. Press: scale 0.98.
- There is no custom focus style yet: the browser's default ring stays. Do not remove it without a replacement.

---

## 3. The handwriting system (the sketch)

One pen for everything hand-made: same ink (`--lp-pen`), same stroke weight, a firm stroke plus a faint second pass (28% opacity, offset 0.9 / 0.7, trailing 0.08), one easing (`PEN_EASE` = `[0.45, 0.05, 0.55, 0.95]`).

### 3.1 Sizes

| Class | Size / line height | Use |
|---|---|---|
| `.lp-hand` | 18 / 24 | Hero side notes |
| `.lp-hand-sm` | 16 / 21 | Hero corner notes |
| `.lp-hand-lg` | 28 / 34 | Notes beside the big statement sentence; scaled by `k = min(1, em / NOTE_EM)` (`NOTE_EM` = 82.3) below 1280 wide |

`.lp-tilt` sets `rotate(-2deg)` from the left top: every note sits at the same slight hand angle. `.lp-hand-line` is one non-wrapping line.

### 3.2 Parts (all in `app/_landing/Hand.tsx` unless noted)

| Part | What it does |
|---|---|
| `HandNote` | Writes lines in with a left-to-right clip-path, `0.055 s` per character. Several note sets cycle every 10 s (`every`). `small` and `underline` props. |
| `Underline` (private) | Double scribble: out past the last letter (`UNDER_OUT`), a lower pass back (`UNDER_BACK`). Hero corners only. |
| `LoopArrow` | Hero arrow: `LOOP_STROKE` plus `LOOP_HEAD`, drawn 0.8 s then 0.22 s, scale 0.5 to 0.62 on the hero. |
| `Pen` (private) | One firm and one faint path. |
| `LOOP_STROKE`, `LOOP_HEAD` | Exported path strings; the statement reuses them. |
| `Statement.tsx` notes | `Note`, `PLACES`, `NOTE_SPAN`, `drawNotes`: the same arrow, driven by the scroll clock instead of a timer. |

### 3.3 Rules

1. A note is one to three words and says what the thing means ("wrong crowd", "not one click"), not what it is.
2. The arrow stops short of its word and points at it; it never touches it. The owner asked for more space twice, so keep a clear gap.
3. All arrows in a view have the same length (`ARROW = 0.4` of the hero arrow's size).
4. No shared vertical line: notes sit in different columns (a zigzag around the sentence), not stacked on one edge.
5. Balance by thirds and symmetry: the union of sentence and notes is centred (section 4.3). Notes go in empty space, never over text.
6. Same style everywhere: Kalam Light, `--lp-pen`, `.lp-tilt`. No second hand font, no coloured pen.
7. At most one note per side at a time on the hero. Phones and reduced motion show no notes on the statement.
8. Notes are draft copy until the owner approves them.

### 3.4 The scroll-driven pen (statement)

Each note is a function of `S`, the words clock (`drawNotes` in `Statement.tsx`), so it also runs backwards:

- `NOTE_SPAN[id].from = WORDS_FROM + (i - 1) * WORD_STEP`, `.to = WORDS_FROM + i * WORD_STEP + WORD_LEN`, where `i` is the index of the word the note is finished with (`NOTES[id].word`). The pen starts one word before and finishes as the word is fully in. The words come in one by one; the pill backgrounds are already there and do not animate.
- Within its span, `p`: text uncovered by `clip-path` over `p 0 to 0.4`, arrow body drawn `p 0.35 to 1` (the head in the last 10% of the arrow). Uses `pathLength=1` and `stroke-dashoffset`.
- `PLACES[id]` sets where each sits: `x` (left, centre, right of its word), offsets `ax` and `ay` in em, `text` side, `flip`, `up`, `rot`, `s`. Tip positions are measured from the real word boxes with every pill fully open (`StatementNotes`), again on resize and after `document.fonts.ready`.
- Notes live inside the sentence's own box, so they rise, fade and step aside with it.

---

## 4. Layout and composition

### 4.1 Container

Every section sits in `.lp-container`: `max-width: var(--lp-max)` (1280), centred, 72px side padding (24px under 900px). Its edges line up with the hero's logo, notes and corners. Sections that need full bleed (backgrounds) put the colour on the outer element and the container inside.

### 4.2 Grid and edges

- Shared edges: things that belong together share a left, right, top or centre line. The problem scene: title top left, beat and count top right on the same 60px line, the arc down the left, the dot field centred on the right third line of the content area, all sharing one vertical centre `--cy = max(50%, 430px)`.
- The arc fades in from 352px so about 100px of clear air stays between the title and the arc.
- Main object on a deliberate point: centre or a third, never "wherever it fits".

### 4.3 Centring a block with marginalia

The block the eye reads is the sentence plus its notes. Do not centre the sentence and hope.
1. Lay the main text out first, centred on the section's vertical centre (`top: var(--cy); translate -50%`).
2. Place each note from the measured box of the word it belongs to (never hard-coded x/y), on a different side or column per note.
3. Measure the union (`getBoundingClientRect` of sentence and every note and arrow) at 1440x900 and 1280x720. Its centre must sit on the section centre, and its margins to the container edges must be close to equal.
4. Re-measure after any size, font or copy change.

### 4.4 Hero-to-section seams: one canvas

Hero and statement share one background (`--lp-bg`). No pin, no edge, no shadow between them.
- The portrait's flat bottom cut dissolves with a mask on the canvas only (`footFade` in `Hero.tsx`): a smoothstep S-curve sampled in 8 steps (9 stops), 170 design px on desktop, 70 on phones. A straight ramp shows as a grey band. 320 was too hazy.
- The film grain gets the same S-curve mask (`.lp-hero::before` in `landing.css`) so there is no tone step where the hero ends.
- Corner notes sit outside the masked layer and keep full ink.
- The next section starts 11% of a screen below the hero's foot (`OVERLAP_VH = -11`, desktop only, applied as `md:-mt-[var(--lp-overlap)]`).
- Any new seam copies this: same background token on both sides, a stepped S-curve mask for anything that has to end, no straight ramps.

### 4.5 Measured-box placement

Never position from guesses. Measure real boxes in the browser at 1440x900 and 1280x720 (and 390 wide), check: nothing outside its frame, no overlaps, equal gaps where things are equal, corners of grouped content inside the dots (about 0.35 of the ring width from the centre; the dots begin near 0.37). The picture group is 47% of the ring width. Audit script ideas: collect `getBoundingClientRect` of every text node and frame at several scroll states and test for overlap.

### 4.6 Hero canvas

The desktop hero is a 1132 x 762 design canvas (`DW`, `DH` in `ring.ts`) scaled by `u = min(w / DW, h / DH)`, anchored to the bottom. Spare width pushes side pieces outward (`sx`, up to 240 per side); spare height goes above the title (`sy`, up to 340). The top bar always sits at the top. Below 900px wide the hero uses the phone layout (section 7).

---

## 5. Motion and scroll architecture

### 5.1 One clock per scene

A scene reads the raw scroll, smooths it once, and everything on screen is a pure function of that one value. On desktop no GSAP tween follows the scroll, no timer fires at a threshold, no second smoother. That is why the scene runs backwards and why parts can never disagree.

Landing implementation (`StatementWheel.tsx`):

| Symbol | Meaning |
|---|---|
| `unit()` | 34% of `window.innerHeight` (`SCROLL_PER_UNIT = 34`). All lengths below are in units. |
| `rawU()` | `-track.getBoundingClientRect().top / unit()`, read first in the tick while the layout is clean. Negative while the scene arrives under the hero. |
| `u` | `rawU()` smoothed once: `u += (target - u) * (1 - exp(-dt * 9))`, `dt` capped at 0.05 s. The idle frame is skipped (no work when not scrolling and settled). |
| `tau` | the timeline: `Finv(u)`, `u` with the dwells undone (5.3). Every clock below reads `tau`. |
| `E` | arrival under the hero, 0 to 1 over `ENTRY` (one screen = 100 / 34 units). |
| `S` | words and notes, 0 to 1 over `S_LEN = 6.2` from `U_WORDS = -1.9`. |
| `X` | the window reveal, 0 to 1 over `X_LEN = 3`, starting `T_X = T_WORDS + 0.7` (the only rest on the finished sentence). |
| `prog` | pairs, 0 to `N - 0.1`, `PER_PAIR = 6.5` units each, starting at `T_PAIR = T_X + 0.95 * X_LEN`. |

A pair `j` is a function of `f = prog - j` (`scene.ts`): problem rests to 0.28, words turn to the fix by 0.50, the fix plays 0.50 to 0.86 (the picture clock `P` equals the dial's turn `q`), and the old picture is gone (0.94) before the next begins. Never two pictures at once. Idle micro animations (dot drift, travelling marks) run on the real time, so the scene is alive when the visitor stops.

Exception: the "landing" offset (section 8, friction) follows the raw scroll, not the smoothed clock, on purpose, because it is the scene's own motion against the page.

### 5.2 Lenis on the GSAP ticker

`components/animations/SmoothScroll.tsx` wraps the page: `ReactLenis` with `autoRaf: false`, `lerp: 0.07`, `wheelMultiplier: 0.8`, `anchors: true`; `gsap.ticker.add(raf)` and `gsap.ticker.lagSmoothing(0)`; a `ScrollTriggerSync` calls `ScrollTrigger.update()` on every Lenis scroll. Lenis is added to the ticker with `prioritize = true`, so it moves the page first and every scene driver reads that same frame's scroll. Result: Lenis, ScrollTrigger and the scene driver share one frame clock. Lenis is off under reduced motion (native scroll). Anything that must scroll on its own gets `data-lenis-prevent`. Never wrap app pages.

### 5.3 Dwells (reading time without stopping)

`HOLDS` in `StatementWheel.tsx`: `{ at, w, e }`. `F(t) = t + sum(e * smoothstep(at - w, at + w, t))` maps timeline to scroll, so around `at` the timeline moves at about a third of the scroll speed, eases in and out, and never stops or jumps. Dots, pen and ring keep moving on their own time. The track is `innerHeight + F(T_END) * unit` tall (5.x). Current dwells: the finished sentence (`at = T_WORDS + 0.3`, `w 0.9`, `e 2.2`) and the first problem (`at = T_PAIR + 0.5`, `w 1.0`, `e 3.0`). Add the same shape to any beat that goes by too fast. Never snap, never auto-scroll.

### 5.4 Window reveal (a shape grows into the next scene)

`createFill` in `Statement.tsx`. No width or height is animated, so text never reflows.
1. A full-screen layer (`[data-fill]`) is clipped with `clip-path: inset(t r b l round ph/2)` to the pill's own box and opened to `inset(0)` as `O = 1 - J` goes to 0, where `J = 0.75 * T + 0.25 * sin(T * pi / 2)` (mostly a straight line so the pace matches the rest, a little sine so it never settles into a stop), `T = clamp01(X / 0.9)`.
2. The layer holds the pill's picture, counter-scaled and shifted (`translate3d(cx * O, cy * O) scale(k0 + (1 - k0) * J)`) so the crop matches the pill at every frame. It fades with `smooth(0.05, 0.7, X)`; the icon fades over the first 30%.
3. Under the picture is the REAL next page on pure `#000`, already laid out where it stays. Its parts arrive by opacity only (`smooth(0, 1, (X - 0.45 - i * 0.05) / 0.4)` per part, the dot field `(X - 0.4) / 0.45`). Nothing lifts, scales or moves, so a heading measures at the same pixel on every frame.
4. The pill box is measured with all pills fully open, when first needed, and again after every `ScrollTrigger` refresh (`invalidate`). The picture's real aspect is read once it loads.

### 5.5 Easing and timing

| Name | Value | Where |
|---|---|---|
| `SOFT` | `cubic-bezier(0.23, 1, 0.32, 1)` (ease-out-quint) | Motion entrances in `Hero.tsx` |
| `--lp-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | CSS hover and press on controls |
| `PEN_EASE` | `[0.45, 0.05, 0.55, 0.95]` | Pen strokes |
| scene smoothing | exponential, 9 per second | scene driver |
| `smooth(a, b, x)` | smoothstep, `scene.ts` | every windowed fade in a scene |
| `EASE`, `DURATION`, `MEDIA` | `lib/gsap.ts` | GSAP helpers (not used by the landing scenes) |

Hero intro (changed Dec 21 for speed): one clock from the moment the title face is loaded (it is self-hosted and preloaded; 0.7 s cap, `FONT_WAIT_MS`). The words no longer wait for the 3D scene, which fades and settles in on its own 0.9 s (scale 1.02 to 1) as soon as it is built. `T` in `Hero.tsx`, seconds: bar 0.05, title lines 0.12 and 0.2 (each rises 0.7 s out of its mask from 135% below), buttons 0.4, side notes 0.8 and 0.92 with arrows 0.55 after each, corner notes 1.3 and 1.38. Small pieces fade and rise 8px over 0.5 s.

### 5.6 Only transform, opacity, clip-path

Animate `transform`, `opacity`, `clip-path` (and SVG `pathLength` or `stroke-dashoffset` for the pen). Never width, height, top, margin. Scene drivers write `element.style` directly each frame (no React state per frame). Hidden parts get `visibility: hidden` as well as opacity 0, and the driver runs once immediately (`tick(0)`) so nothing flashes before the first frame.

### 5.7 Reduced motion and phone fallback

| Case | Behaviour |
|---|---|
| Reduced motion | Lenis off; `gsap.matchMedia` blocks use `MEDIA.motionOk`; no pin; the plain sentence and the pairs as cards; hero uses `MotionConfig reducedMotion="user"` and the pen is drawn already; CSS animations and transitions are off (`landing.css`). |
| Tablet and phone | Same scene, same structure; only the layout changes (see "Sizes" below). Reduced motion only: the plain sentence (`Sentence`, balanced lines) then a dark band with a card per pair. |
| Screen readers | The pinned scene is `aria-hidden`; the plain version is `sr-only` on desktop and reads the same words. |

### 5.8 Off-screen work

Canvas drawing and per-frame work stop when the part is not visible (the dial's `IntersectionObserver` with a 100px margin; the idle skip in the driver). New canvases do the same, cap device pixel ratio at 2.

### 5.9 Pinning without flicker

Hold a scene on screen with CSS `position: sticky`, never with a ScrollTrigger pin and never with `anticipatePin`.

- Markup: `[data-track]` (height set in JS to `innerHeight + F(T_END) * unit`, cleared on cleanup, and set again on every `ScrollTrigger` refresh and `fonts.ready`) containing `[data-scene]` (`sticky top-0 h-screen overflow-hidden`). The scene's progress is `-track.getBoundingClientRect().top / unit`, read first in the ticker.
- Why: a JS pin flips the scene to `position: fixed` from a scroll handler. `anticipatePin: 1` is multiplied by 45 ms of scroll velocity inside ScrollTrigger, so on a fast Lenis scroll the scene went fixed up to 500px early, one frame away from the sentence's own landing offset, and the sentence jumped up and slid back. Sticky has nothing to switch: the browser holds the scene on the compositor.
- Ticker order: Lenis first (`prioritize`), then scene drivers; a driver that runs before Lenis reads last frame's scroll and lags it by 100 to 300px on a fast scroll.
- First-use costs are paid early, not mid-scroll: measure the clip-path window (`fill.prepare()`) on load, resize and when the picture loads; keep the next dark scene painted at opacity 0.002 (not hidden) from when its section starts to arrive (`warm`), so its first paint is not paid when the window opens; cache anything read every frame (`em`, canvas width, picture width via `ResizeObserver`), because reading `clientWidth` or `getComputedStyle` after a style write forces a layout.
- Phones and reduced motion do not use the track.

---

## 6. Section recipe

1. **Research.** Look at the owner's reference, plus two or three award-site references. Write what the idea is in one sentence.
2. **Ask.** Settle real decisions with the owner (options, recommended first): layout, words, assets, any effect. Do not guess.
3. **Wireframe.** Draw boxes at 1440x900 and at 390 wide, with the grid, the main object's point, and the gaps from the spacing scale. Get the nod before building.
4. **Build with tokens.** Use `.lp-container`, `--lp-*` variables, the type roles in 2.2 and the components in section 10. Copy goes in a `content.ts` next to the section; mark draft copy.
5. **Wire the clock.** If it scrolls with a story: one clock per scene (5.1), pure functions of it, no timers, dwells where reading is needed. If it just appears: Motion fade and rise with `SOFT`.
6. **Responsive pass.** Phone fallback, tablet, reduced motion (section 7).
7. **Audit.** Run the Definition of Done below with real screenshots and measured boxes.
8. **Docs.** Roadmap row, `docs/LANDING_PAGE.md` entry, this file if a rule or token changed, public docs and changelog if user-visible.

### Definition of Done

Design (Apple-designer audit)
- [ ] Composition: one grid, shared edges, main object on the centre or a third.
- [ ] Space: only the spacing scale; equal gaps where things are equal; no cramped corners, no big dead areas.
- [ ] No collisions: nothing overlaps, crops or touches anything else, at any size or mid-animation.
- [ ] Hierarchy: one obvious main thing; at most three type sizes; problem and fix, label and value look clearly different.
- [ ] Fewer, better elements: nothing that does not earn its place; no empty placeholder boxes; equal detail across similar cards.
- [ ] Depth: light, shadow and layering consistent; dark sections keep pure black with the soft top glows.
- [ ] Motion: 60 fps, one easing language, nothing jumps, snaps or flickers; things that matter hold long enough to read; reduced motion works.
- [ ] Contrast: AA for text; text never on a busy background without help.
- [ ] Consistency: tokens, fonts and patterns from this file.

Sizes (screenshots, plus frames or a recording for anything that moves)
- [ ] 1440x900 and 1280x720 (measured boxes)
- [ ] 1920x1080
- [ ] 1024 and 768 wide
- [ ] 390 wide (phone), plus a short phone such as 390x664
- [ ] Scroll slowly, fast, and backwards through the whole section

Code and docs
- [ ] `cd frontend && npx tsc --noEmit`
- [ ] `npx eslint` on the touched files
- [ ] `npm run build` (docs compile too)
- [ ] No `markers: true`, no leftover preview switches or `?variant=` params
- [ ] Roadmap row, `docs/LANDING_PAGE.md`, this file, public docs and changelog updated
- [ ] Commit: one short plain line, no AI attribution

---

## 7. Responsive rules

| Width | What changes |
|---|---|
| 1280 and up | Page capped at 1280 (`--lp-max`); 72px gutters; extra width is plain page background. |
| 900 to 1279 | Hero canvas scales down (`u`); sentence size follows `min(100vw, 1280px)`; gutters stay 72. |
| 768 to 1099 (tablet) | The scene keeps the dial, ring, words and card. The name label beside the current number is removed (it is what overflows), the side inset is 40px and the ring takes the room right of the dial: `--fx` centre, `--d: min(74vh, 660px, 100vw - 316px)`. |
| Under 768 (phone) | The dial and the hand notes are removed; the ring is centred (`--fx: 50%`, `--d` fits the width and height), the words-and-card group is wider (`--gw: 58%`), the sentence wraps (balanced) at 34px, side inset 24px. Title, count, ring, words and card stay. |
| Rule | Never swap the scene for a different layout (cards, stacked blocks) to fit a small screen: drop the parts that do not fit, in this order: the name label, the dial, the hand notes. |

Hero on phones: the words stack in normal flow; the 3D scene fills the height left under the buttons and the crop grows to match (up to 760 design px), so there is no empty band. Scale is capped at 1 so tablets show the whole ring.

Touch: the ring is draggable with `touch-action: pan-y` so vertical page scroll still works; pointer parallax is mouse only; hover styles are inside `@media (hover: hover)`; nothing depends on hover to be understood. The product pictures react to the pointer only with quiet row highlights.

Safe areas: the landing page has no fixed bars, so none are handled yet. If a section adds a fixed bar, use `env(safe-area-inset-*)` and `svh` units. The hero uses `100svh`; the pinned scene uses `h-screen`.

Phones get the plain sentence (never the pinned scene) and never depend on pointer, pin or Lenis smoothing.

---

## 8. Problems we hit and how we solved them

| Problem | Symptom | Cause | Fix |
|---|---|---|---|
| Mismatched clocks | A flicker when the problem page first appeared; words crept at half speed while arriving and ran at twice that once pinned | Words, shape and pairs followed different smoothers; the dark scene's GSAP tweens followed the raw scroll | One clock `u`, smoothed once; every part a pure function of it; no GSAP tween on the scroll (5.1) |
| The 20px lift | A visible jump and a colour change as the dark page arrived | A separate dark layer lifted 20px into place over a brown-black shape that then turned black | Window reveal: the real page already laid out on pure `#000` inside the clip; parts arrive by opacity only (5.4) |
| Grain overlay tone step | A faint line where the hero ends | The film grain layer stopped at the hero's edge while the portrait faded out | Mask the grain with the same S-curve as the portrait (4.4) |
| Straight-ramp mask grey band | A grey band at the portrait's foot | A linear mask ramp shows its start and end edges | Smoothstep sampled in 8 steps; length cut from 320 to 170 so the foot is not hazy |
| First-use layout | The grow started from a wrong box, or jumped on the first frame | The pill was measured while pills were closed, before fonts or the picture loaded, or it was stale after a resize | Measure with all pills fully open, only when first needed, invalidate on every `ScrollTrigger` refresh and when the picture loads; notes re-measure on resize and `fonts.ready` (5.4, 3.4) |
| Friction on landing | The sentence's speed fell from 1 to 0 in one frame while the hero kept moving | The scene rose at page speed then stopped dead on pinning | `LAND`: over the last half screen the offset is `d^2 / (2 * d0)` (speed falls in a straight line to 0), before that a constant lift of `d0 / 2` out of sight; follows the raw scroll. A first cubic ease overshot to 1.33x and was dropped |
| Title in the wrong face | The title rose in a fallback font, then swapped | Satoshi was not loaded when the intro started | The intro waits for `document.fonts.load('500 84px "Satoshi"')` and the card fonts; mask lines have room above and below (0.22em / 0.16em) so ascenders and descenders are not clipped |
| Stop and lurch | The page stopped, then jumped, in a pinned scene | `scrub: 1` on top of Lenis smoothing | Lenis does the smoothing; no scrub tweens; `scrub: true` only if a tween must exist |
| A static feeling | The statement moved, sat still, then moved again | Stage changes ran on timers fired at scroll thresholds (NumberFlow, CSS transitions) | Everything a pure function of the clock; micro animations on real time |
| Too fast to read | The finished sentence and first problem passed in a flick | Not enough scroll length per beat | Dwells (5.3), not stops |
| Glow off its heading | The right glow sat far right of its heading | Glows were screen-percentage ellipses | `HeadGlow` is a child of the heading's own box (2.1) |
| Arrow too close | Arrow touched or crowded its word | Tip placed on the word | The tip stops well short; equal arrow lengths (3.3) |
| Wrong test timing | State took up to 10 s to catch up after a jump | A hidden browser pane runs the ticker slowly | Test in a visible tab (about 0.5 s to catch up) |
| Fast-scroll flicker | Only on fast scrolls: the sentence jumped up and slid back as the hero left; a hitch the first time the window opened | `anticipatePin: 1` pinned the scene up to 500px early on fast scrolls; the landing offset ran off the raw scroll one frame apart from the pin; the ticker read last frame's scroll (Lenis ran after it); the window was measured and the dark page first painted at the moment of opening; per-frame layout reads | Sticky instead of a pin; Lenis first in the ticker; measure on load; warm the dark page; cache per-frame reads (5.9) |

Open items found while writing this file:
- The hero switches to its phone layout below 900px, the scene at 768 and 1100 (labels and dial). Decide one set of breakpoints if it ever matters. Card mock text inside the problem and fix pictures is 8.5 to 10px effective and does not scale up at 1920 or on phones: raise the minimums or drop micro labels.
- The statement scene uses `inset-x-[72px]` and `left-[72px]` inside `.lp-container`, whose own padding is 24px under 900px.
- The film grain mask is 170 CSS px, while the portrait mask is 170 design px, which is 170 times `u` on screen. They match only when `u` is 1.
- `--lp-ease` and `SOFT` are two near-identical ease-out-quint curves; `EASE.out` in `lib/gsap.ts` is a third (`power3.out`). Pick one for the landing page.
- `.lp-card`, `.lp-bob`, `.lp-sub` are defined in `landing.css` but unused; `lp-bob` is declared twice with different keyframes.

---

## 9. File map (landing implementation)

| Area | File |
|---|---|
| Route | `frontend/app/page.tsx` (loads Satoshi, wraps in `SmoothScroll`, renders `Hero` and `StatementWheel`) |
| Tokens, controls, grain, hand classes | `frontend/app/_landing/landing.css` |
| Fonts | `frontend/app/brand-fonts.css`, `frontend/app/_landing/handFont.ts` |
| Hero layout, intro timeline, bar, menu | `frontend/app/_landing/Hero.tsx` |
| Hero words | `frontend/app/_landing/content.ts` |
| Hero 3D scene (ring, portrait, grade, grain, parallax) | `frontend/app/_landing/ring.ts` (three.js, `DW` and `DH` design size) |
| Handwriting, arrows, underline | `frontend/app/_landing/Hand.tsx` |
| Smooth scroll | `frontend/components/animations/SmoothScroll.tsx` |
| GSAP setup, `MEDIA`, `EASE`, `DURATION` | `frontend/lib/gsap.ts` |
| Pinned scene, the one clock, dwells, the dark page | `frontend/components/landing/problem/StatementWheel.tsx` |
| Statement sentence, pills, notes, pen, window reveal | `frontend/components/landing/problem/Statement.tsx` |
| Pairs as functions of `prog` | `frontend/components/landing/problem/scene.ts` |
| Words, pill config | `frontend/components/landing/problem/content.ts` |
| Pill glyphs | `frontend/components/landing/problem/icons.tsx` |
| Label and Title | `frontend/components/landing/problem/parts.tsx` |
| Dot ring and dial | `frontend/components/landing/problem/stage/Ring.tsx` |
| Five product pictures and their motion | `frontend/components/landing/problem/stage/Visuals.tsx` |
| Platform marks | `frontend/lib/platformMarks.ts` |
| Images | `frontend/public/landing/` (`hero-portrait-2.webp`, `statement/`, `avatars/`, `brands/`, `posts/`, `hands/` unused) |
| Prompts for generated images | `docs/plans/portrait-prompts.md` |

---

## 10. Component inventory (reuse before you build)

| Component or class | Where | Notes |
|---|---|---|
| `.lp`, `.lp-dark` | `landing.css` | Token scopes; a dark section is a block with `lp-dark` |
| `.lp-container` | `landing.css` | The page grid |
| `.lp-btn`, `.lp-btn-sm`, `.lp-btn-ghost` | `landing.css` | Pill buttons |
| `.lp-icon-btn`, `.lp-menu` | `landing.css` | Round icon button and its menu panel |
| `.lp-serif`, `.lp-mask`, `.lp-logo` | `landing.css` | Title style, rising-line mask with room for ascenders, logo |
| `.lp-hand`, `-sm`, `-lg`, `-line`, `.lp-tilt` | `landing.css` | Handwriting (section 3) |
| `HandNote`, `LoopArrow`, `LOOP_STROKE`, `LOOP_HEAD` | `app/_landing/Hand.tsx` | Pen notes and arrows |
| `PrimaryButton`, `NavMenu` | `app/_landing/Hero.tsx` | Not exported yet: move to a shared file when a second section needs them |
| `Label`, `Title` | `problem/parts.tsx` | Section label and title |
| `Sentence`, `Icon`, `Glyph`, `StatementScene`, `createFill`, `updateStatement` | `problem/Statement.tsx`, `icons.tsx` | Statement pieces and the window reveal |
| `clamp01`, `lerp`, `smooth`, `pairState`, `ringMood`, `arcAt`, `fixProgress` | `problem/scene.ts` | Pure helpers for any scene clock |
| `RingView`, `createRing` | `problem/stage/Ring.tsx` | The dot ring and dial |
| `Content`, `createContent`, `Frame` | `problem/stage/Visuals.tsx` | Product picture frames: 320 x 200 box, 30px header, 16px sides |
| `PLATFORM_MARKS` | `lib/platformMarks.ts` | Four platform logos (Simple Icons, CC0) |
| `SmoothScroll` | `components/animations/SmoothScroll.tsx` | Lenis on the GSAP ticker |
| `gsap`, `ScrollTrigger`, `useGSAP`, `MEDIA`, `prefersReducedMotion` | `lib/gsap.ts` | Always import GSAP from here |
| `Reveal` | `components/animations/Reveal.tsx` | Fade-up on enter; not used on the landing page yet |
| `.lp-card` | `landing.css` | Paper surface with `--lp-shadow`; defined, not used yet |

Before writing a new component, check this table and `docs/LANDING_PAGE.md`. If a piece is used by two sections, move it to `frontend/components/landing/` and add it here.
