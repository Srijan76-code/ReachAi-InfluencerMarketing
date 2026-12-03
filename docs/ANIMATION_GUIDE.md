# Landing page animation guide (GSAP + ScrollTrigger + Lenis)

For the **landing and marketing pages only**. App pages (campaigns, creators, deals) keep the calm Motion
springs in `components/Feel.tsx` and the rules in `docs/UI_GUIDE.md`.

## What we use, and for what
| Tool | Job | Import from |
|---|---|---|
| **GSAP** | Animates anything: timelines, staggers, sequences | `@/lib/gsap` |
| **ScrollTrigger** | Ties animation to scroll: play on enter, scrub with scroll, pin a section | `@/lib/gsap` |
| **SplitText** | Splits a headline into lines/words/chars for line-by-line reveals | `@/lib/gsap` |
| **useGSAP** | React hook: runs GSAP after render and cleans up on unmount | `@/lib/gsap` |
| **Lenis** | Smooth scrolling for the whole page | `components/animations/SmoothScroll.tsx` |
| **Motion** (already here) | Small UI interactions: hover, press, dialogs, lists | `motion/react` |

Rule of thumb: **scroll-driven storytelling = GSAP. Small UI feedback = Motion.** Don't mix both on the same element.

Always import from `@/lib/gsap`, not from `"gsap"`: that file registers the plugins and holds the shared
timing (`EASE`, `DURATION`, `MEDIA`).

## Setup on a page
```tsx
// app/page.tsx (a marketing page)
import { SmoothScroll } from "@/components/animations/SmoothScroll";

export default function Home() {
  return <SmoothScroll>{/* sections */}</SmoothScroll>;
}
```
- Lenis is off when the visitor prefers reduced motion (native scroll).
- Anything inside that must scroll on its own (a code block, a modal): add `data-lenis-prevent`.
- Never wrap app pages: their tables and side panels scroll themselves.

## The rules
1. **Animate only `transform` and `opacity`** (`x`, `y`, `scale`, `rotate`, `autoAlpha`). Never `width`, `height`,
   `top`, `margin`: they make the page stutter.
2. **Every animation has a reduced-motion path.** Wrap scroll effects in `gsap.matchMedia()` with `MEDIA.motionOk`;
   with reduced motion, content is just shown, nothing pins or moves.
3. **Always clean up.** Write effects inside `useGSAP(() => {...}, { scope: ref })`. It reverts tweens and
   ScrollTriggers on unmount, and `scope` keeps selectors like `".card"` inside this component.
4. **Scrubbed tweens use `ease: "none"`.** The scroll position is the clock.
5. **Small moves.** Rise 16–32px, not whole screens. The fade does most of the work.
6. **Pin on desktop only.** On phones, stack the content and use simple reveals (`MEDIA.desktop` / `MEDIA.mobile`).
7. **Meaning never lives only in motion.** The text must make sense with every animation off.
8. **One "wow" per section.** One pinned or scrubbed moment, everything else quiet reveals.

## Recipes

### 1. Fade content up when it enters
```tsx
import { Reveal } from "@/components/animations/Reveal";

<Reveal><h2>Real problems, practical fixes</h2></Reveal>
<Reveal stagger={0.08}>{cards}</Reveal>   {/* children one after another */}
```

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

### 3. Pinned problem → solution sequence (the overlapping circles)
Built: `frontend/components/landing/problem/StatementWheel.tsx` (the circles part of its pinned scene). Lesson from the first try: don't send the same element away and back on every step; move it once, then change only the words.
The section stays on screen while the visitor scrolls through the five problems. The solution circle slides
over the problem circle, then the text swaps to the next pair. The counter shows `01 / 05`.
```tsx
const root = useRef<HTMLElement>(null);
useGSAP(() => {
  const mm = gsap.matchMedia();
  mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
    const pairs = gsap.utils.toArray<HTMLElement>(".pair");
    const tl = gsap.timeline({
      defaults: { ease: EASE.scrub },
      scrollTrigger: {
        trigger: root.current,
        pin: true,                          // hold the section in place
        scrub: 1,                           // follow the scroll, 1s catch-up
        end: () => `+=${pairs.length * 100}%`,  // one screen of scrolling per pair
        snap: 1 / (pairs.length - 1),       // settle on a whole pair
      },
    });
    pairs.forEach((pair, i) => {
      tl.from(pair.querySelector(".solution"), { xPercent: 60, autoAlpha: 0 })   // circles meet
        .from(pair.querySelector(".solution-text"), { y: 24, autoAlpha: 0 }, "<0.2");
      if (i < pairs.length - 1) tl.to(pair, { autoAlpha: 0, y: -24 });          // hand over to the next
    });
  });
  // Phones and reduced motion: no pin; pairs simply stack, each one revealed with <Reveal>.
}, { scope: root });
```
Tip: `mix-blend-mode: difference` on the solution circle makes the overlap flip colour for free.

### 4. Scrubbed parallax (a picture drifting slower than the page)
```tsx
gsap.to(".shot", {
  yPercent: -15, ease: EASE.scrub,
  scrollTrigger: { trigger: ".shot", start: "top bottom", end: "bottom top", scrub: true },
});
```

### 5. Horizontal strip (Find → Price → Reach out → Agree → Track → Pay)
```tsx
const track = root.current!.querySelector(".track") as HTMLElement;
gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth), ease: EASE.scrub,
  scrollTrigger: {
    trigger: root.current, pin: true, scrub: 1,
    end: () => `+=${track.scrollWidth - window.innerWidth}`,
    invalidateOnRefresh: true,  // recompute on resize
  },
});
```

### 7. One shape grows into the next scene (pill → circle)
Put a full-size layer over the stage and animate its `clip-path: inset(... round r)` from one element's box to another's. Measure both boxes in function values with `invalidateOnRefresh: true`, so resizes and late fonts stay right. Hide the small source element at the same moment the layer appears. Built in `StatementWheel.tsx`.

### 6. Count a number up when it enters (e.g. "$12 / month")
```tsx
const obj = { v: 0 };
gsap.to(obj, {
  v: 12, duration: DURATION.reveal, ease: EASE.out,
  onUpdate: () => { el.textContent = `$${Math.round(obj.v)}`; },
  scrollTrigger: { trigger: el, start: "top 85%", once: true },
});
```

### 8. A route the pen draws (sticky stage, one pure-function frame)
Built: `frontend/components/landing/journey/Journey.tsx`. Use it when a long sequence must not feel like another pinned scene.
- A tall track (`height: N * 100svh`) with a `position: sticky; top: 0; height: 100svh` stage inside it. No `pin: true`: a pin fights Lenis. Ancestors must not use `overflow: hidden` (use `overflow-x: clip`).
- ONE `ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", invalidateOnRefresh: true, onUpdate: s => draw(s.progress) })`. `draw(p)` is a pure function of progress: it sets every transform, opacity and `stroke-dashoffset` from `p`, so resizes, late fonts and re-measures can never leave anything half-moved (this replaces the "every tween is a fromTo" rule for this kind of scene). Lenis already smooths the scroll, so no extra scrub lag.
- Recompute geometry in `layout()` on `ScrollTrigger.addEventListener("refresh", …)` and call `draw` again; remove the listener and kill the trigger in the matchMedia cleanup.
- Holds: map progress to a stop position that holds, then eases to the next (`stopPos`). Give each stop about 0.6 of its slice to hold.
- The motion tree is `hidden md:block md:motion-reduce:hidden` and `aria-hidden`; the plain list is `md:sr-only md:motion-reduce:not-sr-only`. Always write the compound `md:motion-reduce:` form.

## ScrollTrigger cheat sheet
| Option | Meaning |
|---|---|
| `start: "top 80%"` | Starts when the element's top reaches 80% down the screen |
| `end: "+=200%"` | Lasts two screens of scrolling |
| `once: true` | Play once, never reverse (reveals) |
| `scrub: true` / `scrub: 1` | Tie progress to scroll (number = seconds of smoothing) |
| `pin: true` | Hold the trigger in place while the animation plays |
| `snap` | Settle on set points when scrolling stops |
| `markers: true` | Shows start/end lines while building. **Remove before committing** |
| `invalidateOnRefresh: true` | Recalculate function values on resize |

## Debugging
- Section jumps when pinned: the pinned element's parent needs no `overflow: hidden`, and don't pin an element that
  has its own CSS `transform`.
- Positions wrong after images or fonts load: call `ScrollTrigger.refresh()` once they're in.
- Works in dev, breaks after navigating: the animation wasn't inside `useGSAP` (no cleanup).

## Checklist before merging a section
- [ ] Imports come from `@/lib/gsap`
- [ ] Only transform and opacity animate
- [ ] Reduced motion: nothing pins or moves, all text readable
- [ ] Phone width (375px): no pin, no sideways scroll
- [ ] No `markers: true` left in
- [ ] `npx tsc --noEmit` and `npm run build` pass
