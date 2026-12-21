# "Use it from your AI": the four slider images (Uilora style)

Owner's direction (Dec 21): build the slider exactly like the Uilora Slider Page (uilora.com, crazy components, slider page), and take
the images from its example pictures rather than trying something new. The slider chrome now matches Uilora: Geist Mono labels, the
slide number and the total at the sides, one bar per slide along the bottom with each slide's line under it. The images tell the story.

## Why the Uilora pictures look so good (and why they feel "not real")
The six Uilora pictures are portraits from Unsplash. They feel unreal **on purpose, because of the light**, not because of the subject:
1. **The light is coloured, not white.** Each face is lit by a theatre gel: pure red, magenta against blue, teal-green, orange with a
   yellow-green edge. Skin is never shown in its natural colour. This is the main reason they look like a dream and not a photo.
2. **Two colours fight on one face.** A strong key colour on one side and a different colour rimming the other (magenta and blue,
   orange and yellow-green). Real rooms never light a face like that.
3. **Crushed blacks.** Everything outside the lit part of the face falls to pure black. No room, no background, no detail in shadow.
4. **Close and filling the frame.** A face, lips or an eye fill the frame. Nothing else is in the picture.
5. **Heavy grade, little detail in highlights.** Colours are pushed and slightly soft, with grain; skin glows rather than showing every
   pore (the lips picture is the one exception: wet, glossy, almost too much, which also reads as unreal).
6. **Calm edges.** The face sits on one side; the other side and the bottom are dark, where the counter, the bars and the labels go.

Our earlier sets were product shots in white or warm "real" light: a small object in empty black. They read as a photo of a thing.
The new set copies the Uilora recipe: **one person, very close, lit only by two impossible colours, everything else black.** The colour
also tells the time of night, so the story is told by the light.

## Rules for all four
| | |
|---|---|
| **Light** | two coloured gel lights, never white or natural light: one strong key colour on one side, a second colour as a thin rim on the other |
| **Shadows** | crushed to pure black; nothing visible in the dark parts, no room or background |
| **Framing** | close-up, the face (or lips, eye, hand) fills most of the frame, 16:9 |
| **Placement** | the face on the right two-thirds; the left third and the bottom 15% fall to black (the counter, bars and labels go there) |
| **Look** | saturated, slightly soft, dreamy, glowing skin, fine film grain; editorial and stylised, not a natural snapshot |
| **Avoid** | daylight, white light, real rooms, visible furniture, smiling-to-camera stock look, sharp HDR detail, text, logos, watermark |
| **Size** | at least 3840 × 2160 (else 2560 × 1440); download without the sparkle watermark |
| **Same set** | the same person, lens and grain in all four; only the two colours change |

## Style block (paste at the end of every prompt)
> stylised editorial portrait, close-up that fills the frame, lit only by two saturated coloured gel lights and no white light at all,
> skin glowing in unnatural colour, strong colour on one side and a thin rim of a second colour on the other, crushed pure black
> shadows, no background visible, dreamy and slightly unreal, soft focus falloff, fine film grain, rich saturated colour grade,
> face on the right two-thirds of the frame, left side and bottom fall to black, 85mm lens, 16:9, no text, no logos, no watermark

## The four prompts (the colour tells the time)

### 1 · Paste one line (evening: orange with a yellow-green rim)
> Close-up of a young founder in profile, chin slightly raised, eyes half closed, one hand near the face, a fingertip resting on a
> glowing laptop key at the bottom right edge of the frame. The face is lit deep orange from the right, with a thin acid
> yellow-green rim along the nose and lips. Everything else pure black. + style block

### 2 · Ask in one sentence (late night: teal-green and cold white-blue)
> Close-up of the same founder looking slightly down and to the left, as if reading a screen just out of frame on the right. The
> face is lit cold teal-green from that screen, with a faint icy blue rim on the hair and cheek. Small bright rectangles of the
> screen reflect in the eyes. Everything else pure black. + style block

### 3 · It works while you sleep (night: magenta against deep blue)
> Close-up of the same founder asleep, head on a dark pillow, eyes closed, lips slightly parted. Half the face is lit hot magenta,
> the other half deep electric blue, as if from a phone glowing face-up on the pillow and the night outside. Everything else pure
> black. + style block

### 4 · Approve over coffee (morning: deep red with a warm gold edge)
> Close-up of the same founder resting the chin on one hand, a small soft smile, eyes on a phone just out of frame. The face is
> washed in deep red, with a warm gold rim on the cheek and the rim of a coffee cup at the bottom right. Everything else pure
> black. + style block

## When the images are ready
Save them as `frontend/public/landing/mcp/evening.webp`, `late.webp`, `night.webp` and `morning.webp` (quality 82, 2560 wide is
enough), replacing the current ones. The slider picks them up as they are. Until then it shows the current laptop and phone renders.
