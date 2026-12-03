# Landing page animation guide (GSAP + ScrollTrigger + Lenis)

Superseded topics moved to docs/DESIGN_SYSTEM.md.

The toolkit for the **landing and marketing pages only**. App pages (campaigns, creators, deals) keep the calm Motion springs in `components/Feel.tsx` and the rules in `docs/UI_GUIDE.md`. How a scroll scene is built here (one clock, dwells, the window reveal, easing, reduced motion) is in `docs/DESIGN_SYSTEM.md` section 5; this file is the toolkit and the generic recipes.

## What we use, and for what
| Tool | Job | Import from |
|---|---|---|
| **GSAP** | Timelines, staggers, the shared ticker | `@/lib/gsap` |
| **ScrollTrigger** | Pin a section, report scroll position, scrub or play on enter | `@/lib/gsap` |
| **SplitText** | Split a headline into lines, words or chars | `@/lib/gsap` |
| **useGSAP** | React hook: runs GSAP after render and cleans up on unmount | `@/lib/gsap` |
| **Lenis** | Smooth scrolling for the whole page, driven by the GSAP ticker | `components/animations/SmoothScroll.tsx` |
| **Motion** | Hero entrance, the handwriting, hover and press, dialogs, lists | `motion/react` |

Rule of thumb: scroll-driven storytelling is GSAP (and the one-clock scene driver). Small UI feedback and one-off entrances are Motion. Don't mix both on the same element.

Always import from `@/lib/gsap`, not from `"gsap"`: that file registers the plugins and holds the shared helpers (`EASE`, `DURATION`, `MEDIA`, `prefersReducedMotion`).

## Setup on a page
```tsx
// app/page.tsx (a marketing page)
import { SmoothScroll } from "@/components/animations/SmoothScroll";

export default function Home() {
  return <SmoothScroll>{/* sections */}</SmoothScroll>;
}
```
- Lenis runs on the GSAP ticker (`autoRaf: false`, `gsap.ticker.lagSmoothing(0)`) and tells ScrollTrigger on every scroll, so everything shares one frame clock.
- Lenis is off when the visitor prefers reduced motion (native scroll).
- Anything inside that must scroll on its own (a code block, a modal): add `data-lenis-prevent`.
- Never wrap app pages: their tables and side panels scroll themselves.

## The rules
1. **Animate only `transform`, `opacity` and `clip-path`** (`x`, `y`, `scale`, `rotate`, `autoAlpha`). Never `width`, `height`, `top`, `margin`: they make the page stutter and reflow text.
2. **Every animation has a reduced-motion path.** Wrap scroll effects in `gsap.matchMedia()` with `MEDIA.motionOk`; with reduced motion, content is just shown, nothing pins or moves.
3. **Always clean up.** Write effects inside `useGSAP(() => {...}, { scope: ref })`. It reverts tweens and ScrollTriggers on unmount, and `scope` keeps selectors like `".card"` inside this component. Return a cleanup from every `mm.add` that adds a ticker callback or an event listener.
4. **A scene has one clock.** Do not tween on the scroll. Read the scroll, smooth it once, and compute every part from it (DESIGN_SYSTEM 5.1). Where a plain GSAP scrub is enough (a phone fallback, a simple parallax), use `scrub: true` and `ease: "none"`; `scrub: 1` on top of Lenis makes the page stop and lurch.
5. **Small moves.** Rise 16 to 32px, not whole screens. The fade does most of the work.
6. **Pin on desktop only** (`MEDIA.desktop`, 768px and up). On phones, stack the content and use simple reveals. The landing page's pin is described in DESIGN_SYSTEM 5.x.
7. **Meaning never lives only in motion.** The text must make sense with every animation off.
8. **One "wow" per section.** One pinned or scrubbed moment, everything else quiet reveals.

## Recipes

### 1. Fade content up when it enters
```tsx
import { Reveal } from "@/components/animations/Reveal";

<Reveal><h2>Real problems, practical fixes</h2></Reveal>
<Reveal stagger={0.08}>{cards}</Reveal>   {/* children one after another */}
```
`Reveal` is built and works, but the landing page does not use it yet.

### 2. Headline revealed line by line
```tsx
const ref = useRef<HTMLHeadingElement>(null);
useGSAP(() => {
  const mm = gsap.matchMedia();
  mm.add(MEDIA.motionOk, () => {
    const split = SplitText.create(ref.current, { type: "lines", mask: "lines" });
    gsap.from(split.lines, {
      yPercent: 100, duration: DURATION.reveal, ease: EASE.out, stagger: 0.08,
      scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
    });
    return () => split.revert();
  });
}, { scope: ref });
```
The hero does the same with Motion and a CSS mask (`.lp-mask`), which also works without GSAP.

### 3. A scene that follows the scroll (the landing way)
Not a recipe to paste: read `components/landing/problem/StatementWheel.tsx` (the driver) and `scene.ts` (the pure functions). In short:
- `ScrollTrigger.create({ trigger, pin: true, start: "top top", end })` only reports the scroll and holds the section.
- A function on `gsap.ticker` computes `u` from the scroll, smooths it once, and sets `element.style` for every part.
- Extra reading time is added with a dwell (a smoothstep of extra scroll length), never by stopping.

### 4. Window reveal (a shape grows into the next scene)
Clip a full-screen layer with `clip-path: inset(... round r)` from one element's box to the whole screen, with the picture inside counter-scaled so its crop matches the source. The real next page sits underneath, already laid out. Measure the source box with everything open and again after each `refresh`. Built in `createFill` in `components/landing/problem/Statement.tsx`; details in DESIGN_SYSTEM 5.4.

### 5. Scrubbed parallax (a picture drifting slower than the page)
```tsx
gsap.to(".shot", {
  yPercent: -15, ease: EASE.scrub,
  scrollTrigger: { trigger: ".shot", start: "top bottom", end: "bottom top", scrub: true },
});
```
Not used on the landing page yet. At most one parallax layer, 10% or less.

### 6. Horizontal strip (Find, Price, Reach out, Agree, Track, Pay)
```tsx
const track = root.current!.querySelector(".track") as HTMLElement;
gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth), ease: EASE.scrub,
  scrollTrigger: {
    trigger: root.current, pin: true, scrub: true,
    end: () => `+=${track.scrollWidth - window.innerWidth}`,
    invalidateOnRefresh: true,  // recompute on resize
  },
});
```
Not built yet. If built, use the one-clock driver instead if anything else on the screen has to follow it.

### 7. Count a number up when it enters (e.g. "$12 / month")
```tsx
const obj = { v: 0 };
gsap.to(obj, {
  v: 12, duration: DURATION.reveal, ease: EASE.out,
  onUpdate: () => { el.textContent = `$${Math.round(obj.v)}`; },
  scrollTrigger: { trigger: el, start: "top 85%", once: true },
});
```
Inside a scene that has a clock, do not start timed counters: compute the number from the clock.

### 8. A route the pen draws (sticky stage, one pure-function frame)
Built: `frontend/components/landing/journey/Journey.tsx`. Use it when a long sequence must not feel like another pinned scene.
- A tall track (`height: N * 100svh`) with a `position: sticky; top: 0; height: 100svh` stage inside it. No `pin: true`: a pin fights Lenis. Ancestors must not use `overflow: hidden` (use `overflow-x: clip`).
- ONE `ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", invalidateOnRefresh: true, onUpdate: s => draw(s.progress) })`. `draw(p)` is a pure function of progress: it sets every transform, opacity and `stroke-dashoffset` from `p`, so resizes, late fonts and re-measures can never leave anything half-moved (this replaces the "every tween is a fromTo" rule for this kind of scene). Lenis already smooths the scroll, so no extra scrub lag.
- Recompute geometry in `layout()` on `ScrollTrigger.addEventListener("refresh", …)` and call `draw` again; remove the listener and kill the trigger in the matchMedia cleanup.
- Staircase: a diagonal path of right, down, right, down with smoothed quarter corners. The camera is `translate3d(-s*DX, -s*DY)`. The line never stops: its speed changes smoothly but is never zero (`timeline.ts`). Per step the card plays over the first half at full speed, then rests for a dwell (camera holds, line crawls), then the camera eases to the next step while the line speeds up again, arriving as the line reaches the next dot; so each card has a moment to be read and there is still no hard stop. Nothing fades between steps; cards and copy are fixed to their step in world space. Do not move the line independently of the cards.
- Consistent scroll: every step takes the same scroll length; the three phases are the only shaping, and the shared lag layer eases everything.
- Visibility: for things that switch on and off inside a hidden parent use `visibility: inherit`, never `visible`.
- The motion tree is `hidden md:block md:motion-reduce:hidden` and `aria-hidden`; the plain list is `md:sr-only md:motion-reduce:not-sr-only`. Always write the compound `md:motion-reduce:` form.

## ScrollTrigger cheat sheet
| Option | Meaning |
|---|---|
| `start: "top 80%"` | Starts when the element's top reaches 80% down the screen |
| `end: "+=200%"` | Lasts two screens of scrolling |
| `once: true` | Play once, never reverse (reveals) |
| `scrub: true` | Tie progress to scroll (Lenis already smooths it; do not add `scrub: 1`) |
| `pin: true` | Hold the trigger in place while the scroll runs |
| `anticipatePin: 1` | Start pinning a frame early to avoid a jump |
| `markers: true` | Shows start/end lines while building. **Remove before committing** |
| `invalidateOnRefresh: true` | Recalculate function values on resize |

## Debugging
- Section jumps when pinned: the pinned element's parent needs no `overflow: hidden`, and don't pin an element that has its own CSS `transform`.
- Positions wrong after images or fonts load: call `ScrollTrigger.refresh()` once they're in (the landing driver refreshes on the next frame and re-measures on every `refresh`).
- Works in dev, breaks after navigating: the animation wasn't inside `useGSAP` (no cleanup).
- Scene lags or catches up slowly while testing: a hidden browser pane runs the ticker slowly. Test in a visible tab.

## Checklist before merging a section
- [ ] Imports come from `@/lib/gsap`
- [ ] Only transform, opacity and clip-path animate
- [ ] One clock per scene; no timers fired at scroll thresholds
- [ ] Reduced motion: nothing pins or moves, all text readable
- [ ] Phone width (390px): no pin, no sideways scroll
- [ ] No `markers: true` left in
- [ ] `npx tsc --noEmit`, `npx eslint` on touched files, and `npm run build` pass
- [ ] The Definition of Done in `docs/DESIGN_SYSTEM.md` section 6
