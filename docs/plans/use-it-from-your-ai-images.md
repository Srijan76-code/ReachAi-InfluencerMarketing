# Use it from your AI: the four photos (v3, Dec 8)

> Not used any more (Dec 9): the owner picked the "Centre stage" layout, with no photos, and the four images were removed from `frontend/public/landing/mcp/`. They stay in git history (before commit "Use Centre stage for the AI section").

**Status (Dec 8):** the v3 set is in. All four are 2000 × 1126 WebP (q84), with a true-black left half. Desk is step 1, sofa and phone step 2, armchair step 3, window step 4. If you replace them, keep the same file names.

The first real set (Dec 8) worked for the composition but not for the mood: the blacks are lifted to grey, there is more than one light in
some frames (the lamp on the sofa), the files are only 1672 × 941 (soft on a 1440 screen, blurry on a retina one), and the skin and fabric
have the smooth "AI" look. This brief fixes all four things. Same woman, same four moments, much darker and much sharper.

| Step | File (in `frontend/public/landing/mcp/`) | Moment |
|---|---|---|
| 1 Connect | `founder-1.webp` | night, at her desk, setting it up on the laptop |
| 2 Any AI | `founder-2.webp` | late evening, on the sofa, the AI on her phone |
| 3 Ask | `founder-3.webp` | laptop on her knees, thinking of one sentence |
| 4 Approve | `founder-4.webp` | first light, by the window, coffee and phone |

## What makes them right for this page
1. **Low key, one light.** Each frame has exactly one light source you can name (the laptop screen, the phone screen, the window). It lights
   her face and hands only. Everything else falls to true black. No lamps, no second rim light, no haze, no glow in the corners.
2. **The left 55% is empty black.** The words sit there. Aim for a near-black field (under 6% brightness) from the left edge to just
   before her shoulder, with no objects, edges or textures in it. She is in the right third, her eyes about 38% down from the top.
3. **Real texture.** Visible skin pores, fine flyaway hairs, the knit of the sweater, real film grain (not noise). This is what makes it
   read as a photograph, not a render.
4. **One woman, one shoot.** Same face as the hero portrait, same black knit sweater, same hair (loose bun, a few strands down), same grade.

## How to generate (best results)
- **Best:** Midjourney v7 with the hero portrait as the character reference, `--style raw`, then upscale. Also good: Flux 1.1 Pro Ultra
  (raw mode) or Krea with the portrait as the face reference; Google's image model or GPT image for keeping her face the same across four.
- Always attach `frontend/public/landing/hero-portrait-2.webp` as the face reference.
- Generate at 16:9, then **upscale 2× with a real upscaler** (Magnific, Topaz Gigapixel or Krea Enhance, low creativity so the face stays
  the same). Final size **3200 × 1800** at least.
- Export WebP, quality 82 (about 250 to 400 KB each). Save over the four files with the same names.

## Shared style (paste at the end of every prompt)
Black-and-white editorial photograph, low-key chiaroscuro, a single soft light source, deep true blacks with no lifted shadows, about 70% of
the frame in near-black darkness. Shot on a Leica M11 Monochrom, 50mm lens at f/1.4, shallow depth of field, natural skin texture with
visible pores, fine flyaway hairs, the texture of a black knit sweater, subtle real film grain. The same woman as the reference portrait:
dark hair in a loose low bun with a few strands falling, small silver hoop earrings, black crew-neck knit sweater. She sits in the right
third of the frame, her eyes about 38% down from the top; the left half of the frame is empty, smooth black. Quiet, calm, premium magazine
feature. 16:9.

**Avoid (negative prompt):** lamps, second light sources, rim lights, glow, haze, fog, bokeh balls, lens flare, gray or lifted blacks,
HDR, plastic or airbrushed skin, heavy makeup, big smile, looking at the camera, visible logos, readable screens, text, other people,
clutter, plants, objects on the left half of the frame, color.

## 1 · Connect (`founder-1.webp`)
Night. She sits at a plain dark wooden desk in a dark room, seen in three-quarter profile from her left, leaning slightly toward an open
laptop. The laptop screen is the only light: a soft cool glow on her face, her hands on the keyboard and the edge of the desk. A thin
charging cable runs from the laptop to the left and fades into darkness. Focused, calm, about to press Enter. [shared style]

## 2 · Any AI (`founder-2.webp`)
Late evening. She sits sunk into a dark sofa, knees up, a closed laptop beside her. She holds her phone in one hand, looking down at it
with a small relaxed smile. The phone screen is the only light: soft light on her face, her hand and the sleeve of her sweater; the sofa
and the room disappear into black. No lamp. [shared style]

## 3 · Ask (`founder-3.webp`)
Closer framing, chest up. She leans back in a dark armchair, laptop on her knees, one hand resting near the keys, looking slightly up and
off to the left as if choosing one sentence. The screen lights her face from below and in front, softly; the rest is black. A quiet,
thoughtful expression. [shared style]

## 4 · Approve (`founder-4.webp`)
First light of the morning. She stands by a tall window on the right edge of the frame, holding a mug of coffee (a thin wisp of steam)
in one hand and her phone in the other, reading with a small easy smile. Soft daylight from the window falls across her face and
shoulder; the room to the left is in deep shadow. The window itself is mostly out of frame, so it does not burn out. [shared style]

## Midjourney form (one line each)
Attach the portrait with `--cref` (or omni reference) and add: `--ar 16:9 --style raw --stylize 50 --q 2 --no lamp, glow, haze, color, text`
1. `black and white editorial photo, woman at a dark wooden desk at night lit only by her laptop screen, three-quarter profile, hands on the keyboard, right third of frame, left half pure black, low-key chiaroscuro, Leica M11 Monochrom 50mm f/1.4, real skin texture, film grain`
2. `black and white editorial photo, woman on a dark sofa at night looking down at her phone with a small smile, phone screen the only light, closed laptop beside her, right third of frame, left half pure black, low-key chiaroscuro, Leica M11 Monochrom 50mm f/1.4, real skin texture, film grain`
3. `black and white editorial photo, chest-up, woman leaning back in an armchair with a laptop on her knees, looking up and off to the left thinking, lit softly by the screen, right third of frame, left half pure black, low-key chiaroscuro, Leica M11 Monochrom 50mm f/1.4, real skin texture, film grain`
4. `black and white editorial photo, woman standing by a tall window at dawn holding a coffee mug and her phone, reading with a small smile, soft window light across her face, room in deep shadow, right third of frame, left half pure black, Leica M11 Monochrom 50mm f/1.4, real skin texture, film grain`

## Finish (two minutes in Lightroom, Photoshop or any editor)
- Set the black point so the empty left half reads as true black (levels: input black up until the left half is under 6% brightness).
- Add a little clarity on her face only; no global sharpening halos.
- Keep all four at the same exposure: put them side by side and match the brightness of her face.

## Checks before you send them
- At 400 px wide: is the left half pure black? Is there exactly one light? Is it obviously the same woman in all four?
- At 100% on a big screen: can you see skin texture and the knit of the sweater? If it looks smooth or waxy, upscale again with less
  creativity, or regenerate.
- No lamp, window or bright object in the top-right corner or along the left half.
