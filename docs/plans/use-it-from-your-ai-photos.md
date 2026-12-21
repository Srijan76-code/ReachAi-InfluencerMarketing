# "Use it from your AI": the four product images

Owner's direction (Dec 21): **product images, not photos of real life.** Minimal, premium, slightly unreal: studio renders of the device
on pure black, like an Apple product page. They must follow the page's dark theme (pure black, soft off-white light, one gentle glow
at the top) so the slider feels like part of the site. One device, one idea, one light per slide. No people, no hands, no rooms.

## The look, in one line
A space-black laptop or phone floating in an endless black studio, lit by one soft light, its screen the brightest thing in the frame,
with a faint reflection on a glossy black floor and lots of empty space around it.

## Rules for all four
| | |
|---|---|
| **Kind of image** | 3D product render (Keyshot / Octane look), not a photograph of a scene |
| **Background** | seamless pure black (#000) fading to very dark grey (#141414) near the light; one soft, wide, off-white glow from the top, like the glows at the top of the page's dark sections. Nothing else: no walls, windows, desks, plants |
| **Floor** | glossy black, showing a soft, short reflection of the device, fading out within a hand's width |
| **Devices** | the same unbranded **space-black aluminium laptop** (thin bezels) and the same **black phone** in every image; fine light catching on the edges; no logos |
| **Light** | one soft key light plus a thin rim on the device's edge. Its colour is the only thing that changes: warm amber (evening), neutral (late), cold blue-grey (asleep), soft gold (morning) |
| **Colour** | almost monochrome: black, greys and the warm off-white #d6d3ca. The only colours are the light's tint and the small green dot on screen 1 |
| **Composition** | 16:9. Device **centre to centre-right**, about 45 to 55% of the frame's width. **Top-left third and bottom edge empty and black** (the slide's title sits top left, the progress bars along the bottom). Each new image opens from the centre of the screen, so the device must be there |
| **Size** | at least 2560 × 1440, better 3840 × 2160. Export JPG or WebP, high quality |
| **Feel** | calm, still, expensive, lots of negative space. Same camera height and lens in all four so they read as one set |

## The screens
The screen content is designed already, in the page's style, so you don't have to describe it in words:

| File (in `docs/plans/use-it-from-your-ai-screens/`) | Goes on | Shows |
|---|---|---|
| `screen-1-evening.jpg` | laptop, slide 1 | your AI's chat: "Set up ReachAI for me. Fetch …/llms.txt and follow it.", ✓ Read the setup steps, ● ReachAI connected |
| `screen-2-late.jpg` | laptop, slide 2 | "3 creators under $500": Tomás Reyes, Nia Okafor, Jonas Brandt with fair prices $250, $230, $150; "3 drafts saved. Nothing sent." |
| `screen-3-asleep-phone.jpg` | phone, slide 3 | lock screen at 03:10 with one notification: "ReachAI · 2 replies read. 3 drafts ready. Nothing sent." |
| `screen-4-morning.jpg` | laptop, slide 4 | "3 drafts need your OK": Tomás, Nia, Jonas, and a light "Send 3 drafts" button |

Their style, if you ever need to describe it: black background; text in a geometric sans (Satoshi; "a clean geometric sans like Satoshi
or Inter" in a prompt), off-white #d6d3ca for main text and warm grey #9a978f for secondary text; rows in a dark panel (#141414) with
hairline dividers and rounded corners; small round black-and-white avatars; one green status dot (#6fbf93); the one button is a pale
warm grey pill (#ccc9c0) with black text. Few words, big type, lots of space. (The source is `screens.html` in the same folder.)

**How to get them onto the device, best first:**
1. **Attach the screen file** to the prompt as a reference image and add: *"Show the attached image exactly as the content of the
   laptop's screen, sharp and undistorted, glowing softly."* Most current tools (ChatGPT images, Gemini / Nano Banana, Midjourney with
   an image reference, Firefly) handle this.
2. If the text comes out wrong, generate with a **blank, softly glowing dark screen** instead and send me the image: I fit the real
   screen onto the device in perspective, with matching glare.

## Style block (paste at the end of every prompt)
> premium 3D product render in the style of an Apple product page, Keyshot render, minimal and calm, endless seamless pure black studio
> background with one soft wide off-white glow from above, glossy black floor with a soft short reflection, single soft key light and
> a thin rim light along the device edges, space-black aluminium finish, unbranded, almost monochrome palette of black, charcoal and
> warm off-white, generous negative space, device centre-right, top-left third and bottom edge empty pure black, 16:9, ultra sharp,
> no people, no hands, no room, no furniture, no plants, no text outside the screen, no logos, no watermark

## The four prompts

### 01 · Evening · "Paste one line."
> A thin space-black laptop open at 110 degrees, seen at a low three-quarter angle from the front left, floating a few centimetres
> above a glossy black floor. A single fine line of warm amber light enters from the left edge of the frame at floor level and runs
> straight to the laptop's side port, like a glowing cable plugging in, its light spilling softly on the floor. Warm amber key light
> from the upper right. The screen shows the attached image. [style block]

Why: one line plugging in = "paste one line". The glowing line echoes the road line that runs through the page's journey section.

### 02 · Late · "Ask in one sentence."
> The same space-black laptop, open, seen almost straight on and slightly from above, resting on a glossy black floor. The screen is
> the brightest thing in the image and its neutral white glow spills forward onto the floor in a soft pool. Very low, neutral key
> light; everything around falls to black. The screen shows the attached image. [style block]

Why: late at night the screen is the only light, and the answer on it (three creators, fair prices) is the hero.

### 03 · Asleep · "It works while you sleep."
> A black smartphone lying flat on a glossy black floor, seen from a high three-quarter angle, its lock screen glowing softly. Far
> behind it, a large, very soft, dim circle of cold blue-grey light like a moon low on the horizon, out of focus. Cold blue-grey rim
> light on the phone's edges. Stillness. The phone screen shows the attached image. [style block, but "device centre-right" stays]

Why: the darkest and quietest slide; the phone works while nothing else moves. The soft moon carries over the moon image you liked.

### 04 · Morning · "Approve over coffee."
> The same space-black laptop, open, seen at a gentle three-quarter angle from the front right, on a glossy black floor. Beside it on
> the left, a small matte white ceramic cup of black coffee with a thin wisp of steam. Behind them, a low, wide band of soft golden
> sunrise light glowing along the horizon line of the black studio. Soft warm gold key light from the right. The screen shows the
> attached image. [style block]

Why: the night is over: the warmest, brightest image, and the one object that isn't a device (the cup) says "morning" without a room.

## Avoid (add as a negative prompt if your tool has one)
photograph, realistic room, window, desk, wood, plants, people, hands, fingers, clutter, busy background, coloured background, neon,
lens flare, bokeh balls, multiple light sources, harsh shadows, text outside the screen, logos, Apple logo, watermark, distorted screen,
garbled text

## Checks before you send them to me
- They look like product renders, not photos: black studio, one light, clean device, nothing else.
- Top-left third and bottom edge are pure black; the device sits centre to centre-right.
- The same laptop, camera height and finish in 1, 2 and 4.
- Screen text is sharp and correct (or the screen is blank and glowing, and I fit it).
- Put them in `frontend/public/landing/mcp/` as `evening.jpg`, `late.jpg`, `night.jpg`, `morning.jpg` (then the paths in
  `components/landing/agents/content.ts` change to them), or just send them and I'll do it.
