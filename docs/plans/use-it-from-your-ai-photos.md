# "Use it from your AI": the four product photos

Four full-screen **product shots**, one per slide, in the style of the Websual "Recent Work" slider (owner, Dec 21): a real device in a
dramatic, styled scene, with the product on its screen. No people's faces. The device is the hero, the scene sets the time of night.

## How to make them (two steps, best result)
AI image tools still garble small interface text, so the screens are done separately:
1. **You generate the scene** with the screen showing a plain, flat, mid-grey glow (prompts below). Say "blank screen" so nothing is
   written on it.
2. **I put the real ReachAI screen on it**: I draw each screen from the product (the right words, numbers and names), then fit it into
   the screen in perspective, with the same light and a little glare, so it looks photographed.

If you'd rather do it in one go, add the "Screen shows" line of each prompt to the prompt itself. Check the text on the screen is
readable and right; if not, use the two-step way.

## Settings for every image
- **Size:** 16:9, at least **2560 × 1440** (3840 × 2160 is better). They fill the whole screen.
- **Composition:** the slide's title sits in the **top-left corner** and the progress bars run along the **bottom**, so keep the top-left
  third and the bottom edge dark and empty. Put the device **centre to centre-right**: each new photo opens from the centre of the
  screen, so the device should be there to be revealed.
- **Same devices in all four:** the same silver laptop and the same black phone, so the four read as one set.
- Light gets warmer and brighter from slide 1 (evening) to slide 4 (morning).
- Export JPG or WebP, high quality. Name them `evening.jpg`, `late.jpg`, `night.jpg`, `morning.jpg` and put them in
  `frontend/public/landing/mcp/` (then the paths in `components/landing/agents/content.ts` change to them).

## Style block (paste at the end of every prompt)
> premium product photography, cinematic low-key lighting, deep black shadows, one strong directional light source, crisp reflections on
> aluminium and glass, realistic materials, shallow depth of field, 50mm lens, subtle film grain, device placed centre-right, top-left
> corner and bottom edge falling to pure black, 16:9, no people, no hands, no text, no logos, no watermark, blank flat grey screen

---

## 01 · Evening · "Paste one line."
> A silver laptop half-open at a low three-quarter angle on a raw concrete desk at dusk, a single hard beam of warm low sunlight cutting
> diagonally across the wall and the keyboard through a window off to the right, long sharp shadows, dust in the beam, the screen
> glowing softly, [style block]

Screen shows: your AI's chat window, dark, with one message: "Set up ReachAI for me. Fetch …/llms.txt and follow it.",
under it a green dot and "ReachAI connected".

## 02 · Late · "Ask in one sentence."
> The same silver laptop fully open on a dark walnut desk late at night, the screen the main light in the room, a cool glow on the
> desk and keyboard, a small brass desk lamp off to the left giving a faint warm rim, a ceramic mug in soft focus in the foreground
> left, deep shadows everywhere else, [style block]

Screen shows: a short list of three creators with round photos, names (Tomás Reyes, Nia Okafor, Jonas Brandt), subscribers
(182k, 240k, 96k) and "fair $250 / $230 / $150", and at the bottom "3 drafts saved. Nothing sent."

## 03 · Asleep · "It works while you sleep."
> A black smartphone lying screen-up on a linen-covered bedside table in a dark bedroom at 3am, the phone screen softly glowing and
> lighting the fabric folds around it, a closed laptop and a glass of water in deep shadow behind it, faint cold blue moonlight through
> a window on the right, very still and quiet, [style block]

Screen shows: the lock screen at 03:10 with one notification: "ReachAI · 2 replies read, 3 drafts ready. Nothing sent."

## 04 · Morning · "Approve over coffee."
> The same silver laptop open on a light oak breakfast table in early morning, golden sunrise light streaming from a window on the
> right with soft window-frame shadows across the table, a white ceramic cup of black coffee with visible steam and the black phone
> lying beside the laptop, warm and calm, the room behind falling into shadow, [style block]

Screen shows: "3 drafts need your OK" with three rows (Tomás · reply drafted, Nia · reply drafted, Jonas · follow-up drafted) and
a light "Send 3 drafts" button.

---

## Checks before you send them to me
- The top-left corner and the bottom edge really are dark.
- The device sits centre to centre-right and is sharp.
- The same laptop and phone in every shot; no people, no hands.
- Screens blank grey (two-step way), or readable and correct (one-go way).
