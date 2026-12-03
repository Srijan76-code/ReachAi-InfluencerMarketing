# Journey section v2: the owner's nine points, as one checklist

Section 3 ("The whole campaign", `frontend/components/landing/journey/`) after the owner's review on Dec 3, 2026. Built on branch `journey-v2` (Dec 3). Update the status column as each part lands; delete this file when all rows are done and `docs/LANDING_PAGE.md` describes the result.

## Decided
| Topic | Decision |
|---|---|
| Scroll | **Continuous road.** No frozen holds. The card starts big and centred on its bend, plays its animation while it drifts along the road, and leaves as the next beat arrives. Every part (card, "No more" sketch, big numeral, mini-map) is a pure function of the one scroll clock, like the problem scene. |
| Card style | **Build all three and compare** behind a temporary switcher (`?cards=app|frameless|mix`), then delete the losers and the switcher. |
| Platform logos | Install `simple-icons` (free, CC0), import only the four marks used, draw them in the page's ink colour. |
| Share the shortlist | A separate animation after the creator list (team members join and comment live), not just a footer line or a sketch. |
| Process | Research and plan first; build only after the owner picks the options below. |

## Checklist
| # | Point | Sub-points | Status |
|---|---|---|---|
| 1 | Scroll feel | 1a continuous road, no holds; 1b card travels from centre onto the bend and on along the road; 1c each beat's animation ends exactly as the next begins; 1d same smoothness and dwell shape as the problem scene (`F(t)` dwell mapping, never stops, never snaps); 1e a visible sense of progress (the mini-map fills); 1f phone and reduced-motion list unchanged | built |
| 2 | Find: layout | 2a remove the dead space at the card's top, right and bottom; 2b "What it does" and "Price" become one block; 2c fixed `https://` prefix before the site name; 2d more minimal, premium look | built |
| 3 | Find: creator list | 3a profile photos; 3b more tags (Strong buy, Trending, Good fit); 3c a clearer "Fit" explanation; 3d team-sharing animation after the list: co-founders join, approve, comment live (real feature: `SharingPanel`, approve / reject / comment) | built |
| 4 | Reach out | 4a drop the template-card look; 4b real platform logos instead of words; 4c show how it happens (per-channel text, Gmail send, follow-up in 4 days, autopilot); 4d real photos and a real post still; 4e options below | built, owner picks |
| 5 | Agree | 5a a real conversation, not three bubbles with prices; 5b many creators, not one; 5c ReachAI reads the reply's intent and drafts the move; 5d built from the real deals UI (`DealsBoard`, `DealChat`); 5e options below | built, owner picks |
| 6 | Track | 6a less AI-looking; 6b creator photos; 6c Rebook / Skip next time stand out; 6d analytics that tell the story (views vs signups, cost per signup); 6e options below | built, owner picks |
| 7 | Assets | the list below; the owner generates, I wire in | built |
| 8 | Labels | 8a remove the "1 Find", "2 Reach out" eyebrows (the big numeral already says it); 8b rework how the numeral looks | built, owner picks |
| 9 | "No more" sketch | 9a animate it on scroll in sync with the card (typed, then struck through as the card's problem disappears); 9b same behaviour in all four beats; 9c same smoothness as the problem scene | built |
| 10 | Close-out | design audit at 1440x900, 1280x720 and 390 (screenshots and frames); `tsc`, eslint, `npm run build`; docs (`LANDING_PAGE.md`, `DESIGN_SYSTEM.md`, `ANIMATION_GUIDE.md` recipe 8, ROADMAP D5, handoff); remove the switcher (after the owner picks) | audit, tsc, eslint, build and docs done; switcher stays until the pick |

## What the real app already has (to copy, not invent)
- **Creator list**: avatar, score, tags, shareable link; teammates approve, reject or comment (`components/SharingPanel.tsx`).
- **Deals**: groups "Your turn", "Waiting for them", "Agreed", "Lost"; a chat per creator with Gmail, Instagram, X, LinkedIn icons, "Sent by your agent" source tags, a drafted reply the founder approves or rewords, a counter, an Agree sheet, autopilot (`components/deals/`).
- **Track**: tiles Spent, Views, Clicks, CTR, ROI, cost per signup; creator table with verdict chips (Rebook, Skip next time), filters Pay / Late / Rebook, per-post views per day (`components/track/`).

## Options to pick (recommended first)
**Reach out (4)**
- A. *One message, written from their video* (recommended): the creator's post still on the left, the message on the right with the detail it quotes ("your 3am outage story") underlined and linked to the video. Below, the four real logos: Email lights up ("Sent from your Gmail"), the others show "You send it". A thin follow-up strip: Day 0 sent, Day 4 follow-up, autopilot on.
- B. *One message, four doors*: the drafted message in the centre; it re-writes itself per channel (email gets a subject line, X is short, LinkedIn formal) under each logo.
- C. *Three creators in one pass*: three rows, each with its own first line written from that creator's video, ticking to "Sent" one by one. Shows "to each" best, "how" least.

**Agree (5)**
- A. *Inbox and conversation* (recommended): a slim list on the left with the real groups (Your turn, Waiting, Agreed) and three creators. The open chat on the right is a real email thread in natural sentences. Under their reply a small "ReachAI read this: wants $320, open to a counter" line, then a drafted counter waiting for your Approve. As it plays, the left list updates (Tomás moves to Agreed, Nia asks for more, Jonas is waiting).
- B. *One chat, many creators*: the chat is the whole scene; a strip of creator photos on top switches which conversation is shown.
- C. *Board*: three columns; creator chips with price tags slide Waiting, then Your turn, then Agreed.

**Track (6)**
- A. *Scoreboard with the story inside* (recommended): one big number ("44 signups", "$22.27 each"), then one row per creator with photo, post still, a views bar next to a signups bar (Nia's views are high, her signups low), cost per signup, and a Rebook or Skip next time chip. The Rebook row lifts, the Skip row dims, each with a one-line why.
- B. *Funnel per creator*: for each creator a horizontal views, clicks, signups, cost strip; no table.
- C. *Close the loop*: the rows end in actions (Pay $270, Rebook, Skip), so the section ends where the product ends.

**Labels (8)**
- A. Remove the eyebrow completely; keep the big faint numeral; the top-right mini-map already names the four beats (recommended).
- B. Keep only the word ("Find"), no number.
- C. Rework the numeral: outline style that fills as the beat plays.

## Card styles to build for the comparison
1. **App**: the real ReachAI screens, hairline edge, no drop shadow, real photos and logos.
2. **Frameless**: no box; avatars, messages, logos and numbers sit on the page and animate in.
3. **Mix**: frameless for Reach out, app window for Agree and Track, light list for Find.

## Assets to generate (the owner makes them; all minimal, UI-focused, matching the cream and ink theme)
Existing: `avatars/a1.png`, `a2.png`, `a4.png`, `brands/nova|orbit|pulse.png`, `posts/cold-plunge.jpg`, `reel-2.jpg`, `reel-3.jpg`.
- **Three creator portraits** for Tomás, Nia, Jonas (square, 512 px, head and shoulders, soft daylight, plain warm-grey background, same style as `a1`/`a2`/`a4`): reuse `a1`, `a2`, `a4` if they fit the names.
- **Three post stills** (one per creator, 9:16 or 4:5, 900 px wide, photographic): a developer's desk at night with a monitor showing a dashboard (Tomás, "3am outage"); a solo founder reviewing a tool on a laptop in a bright room (Nia); a person screen-recording code with a coffee (Jonas). No text, no logos.
- **Two or three teammate portraits** (the co-founders in the sharing animation), same style as the creators.
- Logos: none to generate (`simple-icons`).
Full prompts go in `docs/plans/portrait-prompts.md` once the options are picked.

## Build order after the picks
1. Scroll engine (1) and labels (8): one clock, continuous road, new beat timeline.
2. Find (2, 3), including the team-sharing animation.
3. "No more" sketch sync (9) in all four beats.
4. Reach out, Agree, Track in the picked directions, each in the three card styles.
5. Comparison switcher, owner picks, delete the losers.
6. Audit, checks and docs (10).

## Status (Dec 3)
- Owner's picks: Reach A (from their video), Agree A (inbox and thread), Track C (close the loop), app-window cards. Losing variants, the frameless look and the comparison switcher are deleted.
- Timeline (owner, Dec 3): the fixed centre road was rejected; the owner chose "C · Staircase" from the prototype gallery and asked for rounded corners. A diagonal staircase, camera follows, cards and copy fixed to their step. No tilt, no grid (the prototype had both; the owner asked for the current cards and animation).
- Open: the owner replaces the placeholder photos in `frontend/public/landing/creators/` (prompts in `portrait-prompts.md`); re-check phone (390) and reduced motion after the staircase change; PR.
- Dec 3 (later): scroll made constant (no dwell, linear camera); "No more:" + strike-through replaced by a plain handwritten sentence in its own words and a small curved arrow; step names written on the staircase lines, corner map removed.
- Dec 3 (later): camera rests on each step for 55% of its scroll while the card plays (ink keeps drawing), then eases in and out to the next step for 45%; `SCREENS = 14`.
- Dec 3 (later): composition fix: per-step sideways camera shift centres the copy + card group (equal margins); title aligned to the copy's left edge.
- Dec 3 (later): top-right mini map restored with the step names on its stairs, node labels removed; step number is now a solid grey digit left of the title; the handwritten note keeps its place with a double underline instead of the arrow; Reach headline shortened to two lines.
- Dec 3 (later): line at 40 / 60 (compare 43, 46); double underline closer; corner map now four stairs with names beside or on top.
- Dec 3 (later): owner picked 40 / 60 with names beside the corners (compare bar removed); left block smaller (number 147 px, copy 280 px, title 28 px, sentence 14 px); card and copy centred midway between the stair's two treads so the gaps above and below are equal.
- Dec 3 (later): line at 35 / 65; left block smaller again (number 132 px, copy 250 px, title 26 px, sentence 13 px); cards hug the stair's bend (40 px left and bottom, bottom-left radius 70 px) instead of being centred between the treads; Track note shortened to "No more pasting links by hand."
- Dec 4: one Apple-style corner everywhere: staircase corners are smoothed (60%), boxes use `corner-shape` (`--sq`), journey cards have a figma-squircle clip-path fallback for Safari and Firefox (`SquircleFallback.tsx`); pills and circles unchanged. Package: `figma-squircle` (MIT, no dependencies).
- Dec 4 (later): camera is now hold, draw, slide (timeline.ts `clockOfP`: PLAY 40%, INK 33%, PAN 27% of a step), no fades between steps; stair geometry DX 800, DY 586, AY 36 so neighbouring cards stay off screen; title narrower (36 px) so it clears the line. Four cards redesigned by one agent each with the shared corner (Find 540x434, Reach out 580x392 logos only, Agree 600x482 list + thread, Track 620x450 re-gridded). Per-card CSS split into find/reach/agree/track.css; dev-only bench `/journey-lab?card=0..3&m=0..1`.
- Dec 4 (latest): the line no longer waits on a dot. One step is DRAW 70% (line draws from the dot to the next dot while the card plays over the same progress) then PAN 30% (timeline.ts `clockOfP`).
- Dec 4 (no stay): the line is now drawn at constant speed and never stops; the card plays over the first 60% of a step, the camera eases over the last 40% under the moving line and arrives as the line reaches the next dot (timeline.ts `clockOfP`). The title is step 0, so the route is a little longer (T_END 5.85).
- Dec 4 (Track card): Creators | Analytics switch, signups-over-14-days chart (option A of four drawn for the owner), totals moved from the top to the bottom and driven by the chart's day cursor; creators table reorganised into one five-column grid; per-row pay actions and the pay note removed.
- Dec 4 (premium and minimal pass): each of the four cards audited and rebuilt by its own agent against the problem-page picture language; sizes 460x359, 460x312, 460x370, 480x352; hand cursors dropped except Agree; Track switch now clears the table before the chart appears. Open: next card shows as an empty shell while it slides in; Safari/Firefox fallback and 1280x720 not re-checked.
- Dec 4 (follow-up): no all-caps labels anywhere in the journey (Find header, eyebrow); Track Analytics redone as the same three rows with a small climbing line each (shared scale) instead of a three-line chart.
