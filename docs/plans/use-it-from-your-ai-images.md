# Use it from your AI: the four background images

The section is built on the layered image slider from Osmo: one full-bleed image per step, crossfaded as you scroll, with the big step word and a little light text in front. The images are **backgrounds only**: no text, no logos, no people, no UI. Everything is read on top of them, so they must stay dark and calm where the words go.

| Step | File (in `frontend/public/landing/mcp/`) | Status |
|---|---|---|
| 1 Connect | `connect.webp` | real (a plug on a cable). Drawn 24% wider than the screen from the top left so the cable clears the counter. |
| 2 Any AI | `any-ai.webp` | real (soft side lights, a floor at the right). |
| 3 Ask | `ask.webp` | real (a long floor of light). Moved down 17% so the horizon sits under the words. |
| 4 Approve | `moon.webp` | the owner's moon. Kept. |

To change one, drop a new file over it with the same name; nothing else changes (the cable and the horizon are placed in `agents.css`, so check them if the composition differs). Export 2400 × 1350 (16:9) as real WebP, quality about 80, **under 250 KB each**: dark images with grain compress badly, so keep the grain light.

## Shared style (paste at the end of every prompt)
Black minimal studio, premium product-photography mood. Pure black base (#000 to #0a0a0a). One soft white light source only. Warm-neutral greys, no colour at all. Matte dark floor with a gentle soft reflection. Very fine film grain. Nothing else in the frame. No text, no logos, no people, no screens, no UI. Wide 16:9, 2400 × 1350. Same look and light quality as the moon reference image.

## Where the words fall (keep these areas dark and empty)
The page is a 16:9 frame. The big word sits at the left, about 20% to 45% down. The light text sits under it, about 50% to 90% down. The section title is top left. So keep **the left half, and the whole top strip, very dark and quiet**; put the light on the right third and low.

## 1 · Connect (`connect.webp`)
A single thin glowing white power cable hangs straight down from the top edge of the frame into a soft pool of light on a dark matte floor. The cable is a bit right of centre, about 72 to 80% across the frame. It ends in a small plug resting just above the floor, with a faint reflection on the floor below it. One cable only, no other objects. The left 55% of the frame is almost pure black and empty. [shared style]

## 2 · Any AI (`any-ai.webp`)
An empty dark studio. Two broad soft light panels glow faintly at the far left and far right edges of the frame and cast a very faint wash toward the middle. A matte black floor. The centre of the frame is calm, dark and empty, because a diagram is drawn there. No objects at all. [shared style]

## 3 · Ask (`ask.webp`)
A wide empty dark studio. One long soft strip of white light lies on a matte black floor with a smooth reflection, a clear horizon line about 76% of the way down. The upper 70% of the frame is pure black and empty. The light is brightest a little right of the middle. [shared style]

## 4 · Approve (`moon.webp`, optional redo)
Keep the current moon. If you want to regenerate it so it matches the others, ask for the same moon-like bright ellipse with a spotlight cone, placed at the **top right** (about 70 to 80% across, 15 to 35% down), and a dark floor with a soft reflection at the very bottom only. The text sits left of and under the moon, so nothing bright may sit in the middle or lower right.

## Checks before you drop one in
- Look at it at about 400 px wide: the left half should read as black.
- Text on top must still pass contrast: the brightest area behind any text should be darker than about 20% grey.
- Same black, same grain, same light colour across all four, so the crossfade looks like one room changing light.
