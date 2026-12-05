# "Use it from your AI": redesign handoff (owner's brief)

Written Dec 5, 2026, branch `journey-v2`. This file holds **what the owner wants**, in their words. It deliberately holds no design ideas from the assistant: the assistant's sketches in the session were rejected as weak. The next session should **not build from those sketches**. Ask the owner (AskUserQuestion, recommended option first) before any visual decision they have not already made below. Do not guess or add effects.

## What exists now (to be replaced)
Commit `90feb624` built a four-chapter dark story: `frontend/components/landing/agents/{AgentsStory.tsx, agents.css, content.ts}`, rendered in `frontend/app/page.tsx` after `<Journey />`. The owner judges it **generic and wrongly structured**: replace it, do not patch it. The moon image they supplied stays: `frontend/public/landing/mcp/moon.webp`. Reusable plumbing (sticky track, scroll driver, 1280×720 canvas scaled by `--k`, plain stack for phones and reduced motion) is documented in `docs/LANDING_PAGE.md` and `docs/DESIGN_SYSTEM.md`.

## The owner's requirements

### 1. The words
- "always on" is a weak title. "We could have used some 10 different kinds of sentence."
- "Connected / any agent" and "Paste one line into your agent. It connects itself." are weak: "so much bad returnable".
- They want a **better story, better text, better content, everywhere**. Show them several copy options and let them pick; nothing ships unapproved.
- The title is decided: **"Plug in your AI."**

### 2. The opening: the wire becomes a title
- Drop the "Connected" card and the old "always on" title.
- At the end of the journey the road line finishes at the closing screen ("Likes don't pay. Now you know what did."), which the owner calls the fourth part, "who actually brought signups". **That wire extends downward and plugs into a letter of the new title, coming in from the top.**
- Note for the build: the journey's closing screen is on the light stone background and the new section is black (`.lp-dark`), so the wire has to cross that seam and share an x position on both sides.

### 3. The animation direction (the mp4)
- File: `/Users/apple/Downloads/From Klickpin.com- Save Stylish workwear outfit ideas ... -pin-.mp4` (the details.so-style scene: a dial plus a names list that scrolls).
- Use this kind of animation. **Decided: the dial scrolls like the mp4's list** (a names list that moves as you scroll), not a static dial.

### 4. No dotted ring, no single card
- Do **not** copy the Problem & Fix dotted-dust ring with one card inside it. "It shouldn't be dotted anything at all."
- Not a card either: "We don't actually need a card. We could implement something else more better."
- **The whole background itself changes** from step to step. This is the owner's idea; they have not yet described what each background shows. Ask them (or use their earlier descriptions below) rather than inventing it.

### 5. Build it in the Problem & Fix style
Look at the Problem & Fix page (`frontend/components/landing/problem/StatementWheel.tsx`, `problem/content.ts`) and build this section "exactly the same way, in the same direction": its animation, micro-animations, position of each element. Change enough that it does not look too similar. Take the section label, heading, counter and overall composition from that page; the ring and the card are the two things they said no to.

### 6. Real text everywhere
All replies, drafts and messages must be **real text** (actual sentences), consistent across the whole section. Use the same example story as the journey and Problem & Fix (Pingboard; creators Tomás Reyes, Nia Okafor, Jonas Brandt; the PITCH text) from `components/landing/journey/content.ts` and `problem/content.ts`.

### 7. Bring your own agent (the hub)
"Needs to be made more better." The owner's earlier brief: the hub should feel inspired by their reference image, where one thing glows and not everything. Claude, Codex, VS Code on one side, ChatGPT, Cursor, any agent on the other, ReachAI in the middle. Ask what "better" means to them before redrawing.

### 8. Things the owner already said earlier (still valid)
- **Prompt scene:** it should feel like the user is really entering a prompt and things are happening ("you are entering and doing stuff"), not a static card.
- **Morning scene:** the title is "Wake up to work, ready for your yes" style (wording open, see §1). Inside: a reply from Maya read, a draft written for Leo, a follow-up, and a counter "Drafts need your OK" that **counts 1, 2, 3** at the bottom. It should feel like proper cards with proper micro-animations and composition (the cards may stay here; the "no card" rule is about the main stage). **"Start free" is the last thing** (the button). All cards the same style, same level.
- **Chapter order:** plug in, hub, the user types a prompt and things happen, morning. The "overnight run" part was removed because the morning part covers it.
- **Transitions between chapters:** slider-style dissolves, built by us (no paid or WebGL component). Short pin that leaves instantly after the last beat.
- **References:** only the **moon image** is a real asset. Everything else is drawn.
- **Real images/text:** in the earlier reference ("simple" poster, glowing letter) only one letter lights up, not the whole word.

### 9. How to work (owner's standing rules)
- If anything is unclear, **tell them how you understood it and ask before changing code**. Use AskUserQuestion with the recommended option first.
- No effects they did not ask for (no tilt, glow, parallax).
- Follow `docs/DESIGN_SYSTEM.md`, `docs/DESIGN_PRINCIPLES.md`, `docs/UI_GUIDE.md` and the frontend design audit in the root `CLAUDE.md`: shared tokens, spacing scale, ≤3 type sizes, one easing, no collisions, contrast, reduced motion. Audit at 1440×900, 1280×720 and 390 wide before calling it done; measure real boxes in the browser.
- Keep claims honest, checked against `frontend/content/docs/mcp.mdx`: agents write **drafts**, ReachAI checks and saves them in the creator's chat tagged "agent"; the founder presses Send; an agent can send only if allowed per campaign (max 10 a day, preview, 30-minute validity); it never agrees a price or moves money alone; searches start only after the agent states the credit cost and the user agrees; a scheduled routine reads the inbox and drafts replies. Claude and ChatGPT apps need custom connector clicks; Claude Code, Codex, Cursor and VS Code can self-connect from a pasted prompt.

## Before finishing, as always
`cd frontend && npx tsc --noEmit && npm run build`; update `docs/LANDING_PAGE.md`, `docs/ROADMAP.md` (item D4) and `frontend/content/docs/changelog.mdx`; commit locally with one short plain line, **no AI attribution**; do not push.

## Still open (not part of this brief)
Footer / closing band, phone pass, self-hosted Satoshi, portrait rights; unverified real fast scroll, Safari/Firefox, 1920×1080, 1024/768 widths and reduced-motion look. The moon image is soft on very large screens (the owner can supply a bigger one).
