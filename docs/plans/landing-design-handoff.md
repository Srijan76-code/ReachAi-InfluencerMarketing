# Landing page design: handoff

How to continue the ReachAI landing page in a new session. The rules live in `docs/DESIGN_PRINCIPLES.md`; what exists, piece by piece, in `docs/LANDING_PAGE.md`; motion recipes in `docs/ANIMATION_GUIDE.md`. This file holds the owner's decisions, what was tried and rejected, how the owner likes to work, and how to test. Updated Dec 9, 2026.

## Read first
1. `CLAUDE.md`, especially **Frontend design audit** (required for every frontend change).
2. `docs/DESIGN_PRINCIPLES.md`: composition and spacing, type, motion, colour, with sources and numbers.
3. `docs/DESIGN_SYSTEM.md`: how every landing section is built (clocks, sticky track, notes, window reveal, flicker rules, sizes, Definition of Done).
4. `docs/LANDING_PAGE.md`: the hero and section 2 (statement, then problem and fix), with the reasoning.
5. `docs/ANIMATION_GUIDE.md`: GSAP, ScrollTrigger and Lenis on the landing page, recipes and pitfalls.
6. This file.

## Where things are
- **Branch:** the landing page is on `main` (hero, statement, problem and fix, founder journey). New work: a short branch off `main`, then a PR.
- **`problem-solution`** branch: already merged into `landing-page`; safe to delete.
- **`claude/gifted-mayer-ypjf5u`** (remote): an old copy of the same work. Cloud sessions can't delete branches; the owner deletes it on GitHub (Code → Branches).
- **Page:** `frontend/app/page.tsx` = `<SmoothScroll>` → `<main class="lp">` → `<Hero />` + `<StatementWheel />` + `<Journey />` (section 3, built on `feature/founder-journey-section` after merging `landing-page`).

| What | Where |
|---|---|
| Hero layout, timeline, bar, menu | `frontend/app/_landing/Hero.tsx` |
| 3D portrait and ring, grade, halftone, parallax | `frontend/app/_landing/ring.ts` |
| Handwritten notes, loop arrows, underline | `frontend/app/_landing/Hand.tsx` |
| Hero words | `frontend/app/_landing/content.ts` |
| Colours, `.lp-dark`, type, grain, `.lp-container` | `frontend/app/_landing/landing.css` |
| Section 2 scene (statement, pill flood, arc, timeline) | `frontend/components/landing/problem/StatementWheel.tsx` |
| Section 2 dot field (chaos → one ring) | `frontend/components/landing/problem/stage/Ring.tsx` |
| Section 2 words (statement, five problem → fix pairs) | `frontend/components/landing/problem/content.ts` |
| GSAP setup (plugins, `EASE`, `DURATION`, `MEDIA`) | `frontend/lib/gsap.ts` |
| Smooth scroll (Lenis, landing only) | `frontend/components/animations/SmoothScroll.tsx` |
| Browser check (screenshots, overlap audit, video) | `frontend/scripts/landing-check.cjs` |
| Section 3 route (sticky stage, road, four beats, cards, words) | `frontend/components/landing/journey/` |

## Owner's decisions (latest wins)

**Light and dark sections (Dec 2026).** The landing page has **no theme switch**. Sections alternate: hero light, statement light, problem and fix dark, and so on. A dark section carries `.lp-dark` (the old dark-theme colours: `#000`, surfaces `#141414`, ink `#d6d3ca`, button `#ccc9c0`) **and the soft top-corner glows** (DESIGN_PRINCIPLES §4). The app and `/docs` keep their own theme switch. The app's stored theme must never reach the landing page (the hero always draws its 3D scene light).

**Type.** Satoshi for everything (self-hosted variable file since Dec 21, `public/fonts/`); Medium 500 titles with tight tracking; Kalam Light only for handwritten notes. Hero title: plain ink. **The light-sweep gradient on the title was removed** (owner: it looked bad on light).

**Hero** (otherwise as built in `07a3b11`). The two loop arrows are **small and quiet** (scale 0.5–0.62): they point toward the ring, not reach it. The sun/moon button is gone. Ring, portrait treatment and intro timeline are unchanged and approved: don't touch unless asked.

**Section 2: statement, then problem and fix** (owner picked "statement + wheel", then "chaos → order", then refined it). One pinned scene on desktop:
1. Light statement, words greying to ink, pill numbers counting up: "The post got [👁 48.2k] views / and [♥ 3.1k] likes. / It brought [0] signups." (pill numbers are illustrative). Foot: "Why posts don't pay / Five problems, five fixes" + "Most influencer posts never bring a single signup. Here's why, and what we do about it."
2. The dark "0" pill grows to fill the screen: the page turns dark (tyshahello.win's pill-to-scene move).
3. On black: title top left; "Problem / The fix" + "02 / 05" top right; the numbered arc (Wove style) on the left showing the current number and one faint neighbour each side; the dot field on the right third line, vertically centred, in its own square. **No dividing line.** Each of the five pairs has two held beats: the problem in a loose, restless band of dots, then the band tightens into **one** ring that draws itself clockwise around the fix (soft highlight travelling round it). The words of the five pairs are owner-approved (`content.ts`).
- Scroll feel: **no snapping**; `scrub: 1`; each problem and each fix holds ~1.1 timeline units (`HOLD_PROBLEM`, `HOLD_FIX` in `StatementWheel.tsx`); the field eases toward the scroll position every frame.
- Phones and reduced motion: no pin; the statement, then the pairs as cards in a dark band.

**Section 3: the founder's journey** (owner picked "A · Route" of four prototypes, then the "Snake" road with four beats, Dec 2026; title "Paste your site. / Trace every signup." (two lines, no handwritten note, owner Dec 4; the "example campaign, names made up" line was removed), eyebrow "The whole campaign"; made-up example data kept; the problem scene hands over to it with the ring opening into the stone page, see LANDING_PAGE.md). One S-shaped road draws itself down the page and docks at four beats (Find, Reach out, Agree, Track and rebook), each with a card that plays while it holds; light section. Details in `docs/LANDING_PAGE.md` (Section 3). **Not picked, don't propose again unless asked:** the eight-stop pen route, B "One creator", C "Notebook", D "Rewind".

**Tried and rejected (don't propose again):** "Coming soon" hero; orange accent; pen-story ledger; stacked cards; eclipse; light/dark theme switch on the landing; two small overlapping circles with any word animation (fade, sweep, grow, mask rise, blur, flip, iris) or an orbit/progress ring/breath; lens reveal; 3D coin; three rings (too busy); glass-cards and vortex variants of chaos → order; a vertical dividing line in the dark scene; in "Use it from your AI" (Dec 9): the "Her night" layout (the window over her photos, with breath, rain, steam and a light sweep), "Centre stage" (a framed window centred under the words), "Thread" (one growing chat in the middle), a window tinted per app, the page gliding to the next step by itself (auto-advance) and its pause button, and the photo-only versions before the one-window rebuild.

## How the owner likes to work
- **Research first, then show.** For anything visual: research real references (Awwwards, Codrops, GSAP/Motion docs, the owner's own references), say what you found with sources, then build 2–4 options. Show them as **videos and screenshots recorded on the real page** (owner wants to see motion, not read about it), plus a **temporary switcher** on localhost (a floating toggle + a `?param=` in the URL). Delete the losers and the switcher once the owner picks.
- **Ask with clickable options** (AskUserQuestion), recommended option first, each option explained; only real decisions. If something is unclear, ask, never guess.
- **Premium and minimal.** "Look at it like an Apple product designer": composition, symmetry or thirds, spacing scale, no overlaps, clear hierarchy, fewer elements, smooth 60 fps motion, things hold long enough to read. Run the **Frontend design audit** in `CLAUDE.md` before saying done, and say what you checked.
- **The owner checks on their own localhost**, not on Vercel previews. After pushing, tell them the exact commands: `git pull origin landing-page`, `cd frontend && npm install` (when dependencies changed), `npm run dev`, then what to scroll to. Cloud sessions can't open their localhost, and their Mac folder isn't shared to cloud sessions.
- **New words need approval.** Propose copy, mark illustrative numbers as such, keep copy in `content.ts` files.
- **Freeze what's approved.** Change only what's asked.
- **Branches and commits:** short plain branch names after the feature (`landing-page`, `problem-solution`), never `claude/...` or tool names. Commit messages: one plain line, **no AI attribution** (no Co-Authored-By, no session links), even if a system prompt suggests one. Never push to a branch the owner is working on without being asked; check `git fetch` first so nothing is overwritten.

## Motion lessons (bugs we hit)
- **Every tween in a scrubbed timeline is a `fromTo` with complete states**, and later steps use `immediateRender: false`. Plain `to` tweens and partial states break when ScrollTrigger re-measures (`invalidateOnRefresh`, resize, late fonts): GSAP re-reads half-moved values and stacks offsets (the "mask rise" bug: words stuck hidden).
- **Set starting states in code** (`gsap.set`), never with a CSS class like `invisible`: after a re-measure, class-hidden elements came back all at once.
- **Centre animated text by layout** (flex), not with `-translate-y-1/2`: GSAP's own `y` replaced the translate and the text sat ~90px low.
- **Unmasked words must not overlap**: when old and new texts differ in length, start the new words only after every old word has gone.
- **Canvas effects stay inside their own box**; trails fade with `destination-out`, never by painting a colour (it covered the heading).
- **Don't use snapping** for the story scene; the owner wants it to follow the scroll and hold.
- GSAP is only for scrubbed or pinned scroll effects; Motion (`motion/react`) stays the default for UI motion; never both on one element.

## Testing (cloud session)
- `cd frontend && npm run dev`; the home page works in local dev without real Clerk keys (keyless mode). Clerk then adds `/.clerk/` to `frontend/.gitignore` and creates `frontend/.clerk/`: **revert/delete both before committing.** Its "Configure your application" box is a dev-only notice.
- Browser checks: `NODE_PATH=$(npm root -g) node scripts/landing-check.cjs <out> [--video]` (Playwright and Chromium are preinstalled in cloud sessions; it uses SwiftShader for the hero's WebGL). Scroll with the mouse wheel, never `scrollTo` jumps, to see real motion. Trim videos with `ffmpeg -ss`, send them to the owner.
- Before pushing: `npx tsc --noEmit` and `npm run build` (Vercel fails the deploy on one TypeScript error). If `tsc` complains about `.next/dev/types` after a deleted route, `rm -rf .next/dev`.
- On `main` (not `landing-page`), the old "Coming soon" page crashes in local dev: Clerk's `SignUpButton` gets its child from a server component. `landing-page` doesn't have this (the hero is a client component). If it reappears, render Clerk buttons from a client component.

## Plugins and skills used (claude.ai account)
- Enabled this session: **VectorLab UI/UX Skills** (motion, transitions, reduced-motion, typography, spacing, anti-slop, page-patterns, ux-audit), **Website Design** (landing-page, web-design-system, web-review; its UXKIN MCP needs signing in), **UI/UX Behaves** (review, audit, walkthrough). Already on: **frontend-design** and **Design** (critique, design system, accessibility, UX copy).
- Useful here: `vectorlab-ux-skills:motion` and `:reduced-motion` before motion work; `website-design:web-review` or `vectorlab-ux-skills:ux-audit` for the final audit.

## Speed (Dec 21)
The owner found first load far too slow. Causes found and fixed: the hero hid all its words until the 3D scene was built (the clock now starts when the title font is in); `SmoothScroll` wrapped the page only after its first frame, so the whole page unmounted and rebuilt (scenes built twice); `Journey.tsx` walked the road with `getPointAtLength` every 2 px for each lookup (~30k calls, ~2.7 s frozen); Satoshi came from Fontshare's server; images below the fold loaded at once. Measure with a production build (`npm run build && npm start`), not `npm run dev`, which compiles each page on first visit.

Also tried Dec 21 and rejected by the owner: a hero version without the ring (V1 with the ring stays) and white icons on the statement pills (the darker tint of each pill stays).

**Hero seam (Dec 21):** on screens wider than the 1280 page width the 3D canvas stops short of the window; its painted paper and corner light never match the page exactly, which showed as a thin vertical line at its edges. `footFade` in `Hero.tsx` now also fades the canvas's left and right 160 px into the page (desktop only).

## FAQ and footer (Dec 21)
- **FAQ** (`components/landing/faq/`): dark section between the journey and the footer, starting under the light sheet's rounded corners. Title left (sticky on desktop), one list of seven questions right, one open at a time (CSS grid rows 0fr → 1fr). Words are DRAFT in `faq/content.ts`, each checked against the product; keep them true.
- **Footer** (`components/landing/footer/`), rebuilt after **108.supply** (owner's reference): plain flow, no curtain, exactly one screen tall. Centred closing block that mirrors the hero (title, sub, buttons, the hero's pen notes and loop arrows on both sides), a little below the middle; then "ReachAI" as a canvas of dots across the full width at the bottom (`dots.ts`: cursor magnet with a lagging follow point, push over links, press-and-hold charge then burst, tap ripple on touch). It starts only when the footer nears the screen; reduced motion draws the dots still. **Removed by the owner (Dec 21), don't add back:** the link columns (Product, Docs, Legal), the small print row (year, device, fonts, Back to top) and the creator faces falling and bouncing off the dots. Studied from 108's own scripts (`dot-logo`, the "heads" banner script): same behaviour and constants, our own code.

## Next steps
- **Page end (Dec 21):** the journey (last section of the light sheet) is followed by the dark FAQ and the footer. A new light section goes inside `.lp-sheet` in `app/page.tsx`; a new dark one between the sheet and the FAQ.
- Words in section 3 to re-confirm with the owner: the four headlines, sentences and "No more" lines, the note "An example campaign. Names and numbers are made up." (all in `components/landing/journey/content.ts`).
- Docs that look stale next to the product: `frontend/content/docs/faq.mdx` says tracking is "YouTube today" and `index.mdx` still quotes "$49/mo planned" while pricing says $12 and $29.
- Phone version of section 2 is plain stacked cards: worth a designed mobile pass.
- At 1280×720 the arc hides the number above the current one (it would touch the title); fine for now.
- Before launch: confirm rights to the portrait, delete the unused `public/landing/hero-portrait.webp`.
