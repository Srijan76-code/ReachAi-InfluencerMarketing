# "Use it from your AI": the four mockup images

Owner's direction (Dec 21): the slider works like the Uilora slider page. There is **no title over the picture**: the images tell the
story on their own, and each slide's line ("Paste one line", "Ask in one sentence", "It works while you sleep", "Approve over coffee")
sits as a small label under its progress bar. So each image must read as a clean **product mockup**: the device big, the screen
facing you and easy to read, one simple prop that says the time of night, on the page's black.

## What changed from the first set
The first renders were right in mood but the devices were small and turned away, so the screen (the actual story) was tiny. Now:
- the device is **big** (60 to 70% of the frame's width) and **centred**;
- the screen faces the camera **almost straight on** (at most 15 to 20 degrees of turn), so its words read at a glance;
- it should feel like a **mockup**: clean, symmetrical, studio-perfect, nothing real-life about it.

## Rules for all four
| | |
|---|---|
| **Kind of image** | premium device mockup render, like the mockups on Apple's or Linear's site: clean studio, perfect materials, no real room |
| **Background** | seamless black (#000) with a soft, wide off-white glow behind the device (the page's dark sections have the same glow at the top). Nothing else |
| **Floor** | glossy black with a short, soft reflection of the device |
| **Devices** | the same unbranded space-black laptop (thin bezels, no logo) in 1, 2 and 4; a black phone in 3 |
| **Light** | one soft key light, a thin rim on the edges. Only its colour changes: warm amber, neutral, cold blue-grey, soft gold |
| **Composition** | 16:9, device **centred**, 60 to 70% of the width, screen facing the camera. Keep the **bottom 15%** dark and empty (the labels and bars sit there) and a little room on the far left and right at mid-height (the slide numbers) |
| **Screen** | **blank, evenly lit, dark grey** (I fit the real ReachAI screen onto it afterwards; see below) |
| **Size** | at least 3840 × 2160 if your tool allows, else 2560 × 1440. Download **without the sparkle watermark** |
| **Same set** | same camera height, lens and floor in all four, so they feel like one series |

## Style block (paste at the end of every prompt)
> premium device mockup render, clean product shot in the style of an Apple product page, perfectly centred and symmetrical, device
> large in the frame, screen facing the camera, blank evenly lit dark grey screen, seamless pure black studio background with one soft
> wide off-white glow behind the device, glossy black floor with a soft short reflection, single soft key light and a thin rim light on
> the edges, space-black aluminium, unbranded, minimal, calm, ultra sharp, 16:9, bottom of the frame dark and empty, no people, no hands,
> no room, no furniture, no text, no logos, no watermark

## The four prompts

### 01 · Paste one line
> A space-black laptop open at 105 degrees, seen straight on from slightly above, centred and large in the frame, its screen facing the
> camera. One thin line of warm amber light runs in from the left edge of the frame along the floor and plugs into the laptop's left
> side port, glowing softly on the floor. Warm amber rim light. [style block]

Screen I fit on: your AI's chat with "Set up ReachAI for me. Fetch …/llms.txt and follow it." and **"ReachAI connected"** with a
green dot.

### 02 · Ask in one sentence
> The same space-black laptop, open, seen perfectly straight on, centred and large in the frame, the screen facing the camera and
> glowing; its cool neutral light spills forward onto the glossy floor in a soft pool. Neutral rim light. [style block]

Screen: **"3 creators under $500"**: Tomás Reyes, Nia Okafor, Jonas Brandt, with fair prices $250, $230, $150, and "3 drafts saved.
Nothing sent."

### 03 · It works while you sleep
> A black smartphone standing upright on a small black stand, seen straight on, centred and large in the frame, screen facing the
> camera. Far behind it, a large, very soft, dim circle of cold blue-grey light like a full moon, out of focus. Cold blue-grey rim light
> on the phone's edges. Very still. [style block]

Screen: the lock screen at **03:10** with one notification: "ReachAI · 2 replies read. 3 drafts ready. Nothing sent."
(Standing upright, the phone's screen is big and readable; lying flat it was hard to read.)

### 04 · Approve over coffee
> The same space-black laptop, open, seen at a gentle angle from the front right (about 15 degrees), large in the frame, screen facing
> the camera. On its left, a small matte white ceramic cup of black coffee with a thin wisp of steam. Behind them, a low, wide band of
> soft golden sunrise light along the horizon of the black studio. Soft warm gold rim light. [style block]

Screen: **"3 drafts need your OK"**: Tomás, Nia, Jonas, and a light **"Send 3 drafts"** button.

## Avoid (negative prompt)
photograph, real room, window, desk, wood, plants, people, hands, clutter, coloured background, neon, lens flare, bokeh, harsh shadows,
tilted or turned-away screen, small device, text anywhere, logos, Apple logo, watermark, sparkle mark

## The screens
Designed already, in the page's style (Satoshi, off-white text on black, dark rows with hairlines, one green dot, a pale grey pill
button): `docs/plans/use-it-from-your-ai-screens/` (`screen-1-evening.jpg`, `screen-2-late.jpg`, `screen-3-asleep-phone.jpg`,
`screen-4-morning.jpg`; source `screens.html`). Generate with a **blank screen** and send me the four images: I fit the real screens
onto them in perspective with the glass sheen kept, as with the first set. (Attaching the screen as a reference image and asking the
tool to show it exactly also works sometimes, but the text often comes out garbled.)

## Checks before you send them
- It looks like a mockup: centred, clean, big device, black studio, nothing else.
- The screen faces the camera and is blank (or exactly right).
- Bottom 15% dark and empty; same camera and floor in all four.
- No sparkle mark, and as large as your tool allows.
