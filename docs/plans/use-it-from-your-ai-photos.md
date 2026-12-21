# "Use it from your AI": the four slider images (Uilora style)

Owner's direction (Dec 21): build the slider exactly like the Uilora Slider Page (uilora.com, crazy components, slider page), and take
the images from its example pictures rather than trying something new. The slider chrome now matches Uilora: Geist Mono labels, the
slide number and the total at the sides, one bar per slide along the bottom with each slide's line under it. The images tell the story.

## Why the Uilora pictures look so good
1. **They fill the whole frame.** Extreme close-ups: lips, a nose, a fingertip. No room, no background, no "scene", so nothing is wasted.
2. **One hard side light (chiaroscuro).** One side is lit, the other falls to near-black. Depth and drama with almost nothing in frame.
3. **Texture you can almost touch.** Pores, freckles, gloss on lips, fine hairs. Macro detail reads as premium and real at once.
4. **One colour mood per picture.** Warm skin and soft red, or magenta against blue. Each slide has its own colour, so a change is felt at once.
5. **Shallow depth of field and film grain.** One plane sharp; grain makes it feel like film, not a 3D render or a stock photo.
6. **Off-centre subject, calm edges.** The key detail sits on the right two-thirds; the left side and the bottom stay quiet, which is
   exactly where the counter, the bars and the labels sit.

Our earlier sets (a laptop or phone on a black studio floor) were product shots: a small object and a lot of empty black, the opposite
of these rules, which is why they felt flat next to Uilora. The new set follows the rules and lets the **light of the screen** tell the
story. No screen has to be readable, so no compositing is needed.

## Rules for all four
| | |
|---|---|
| **Framing** | extreme close-up, the subject fills the frame edge to edge, 16:9 |
| **Subject** | on the right two-thirds; the left third and the bottom 15% darker and calmer |
| **Light** | one hard light from the side, the other side falling to black; its colour changes per slide to show the time |
| **Texture** | real skin (pores, fine hairs, a few freckles), no smoothing, no plastic look |
| **Lens** | 100mm macro look, very shallow depth of field |
| **Finish** | fine film grain, slightly muted colour, rich blacks; no text, logos or watermark |
| **Size** | at least 3840 × 2160 (else 2560 × 1440); download without the sparkle watermark |
| **Same set** | the same person, lens and grain in all four |

## Style block (paste at the end of every prompt)
> extreme close-up editorial beauty photograph, subject fills the entire frame, 100mm macro lens, very shallow depth of field, one hard
> side light with the other side falling into deep black shadow, real skin texture with pores and fine hairs, no retouching, fine 35mm
> film grain, rich blacks, muted cinematic colour, subject on the right two-thirds, left side and bottom of the frame darker and calm,
> 16:9, no text, no logos, no watermark

## The four prompts

### 1 · Paste one line (evening, warm amber)
> Extreme close-up of a fingertip pressing the Return key of a dark laptop keyboard, the fingernail and skin ridges razor sharp, the
> other keys falling out of focus. A warm amber desk lamp from the right lights the finger and the edge of the key; a faint cool glow
> from the screen touches the top of the frame. Evening, warm amber and deep brown. + style block

### 2 · Ask in one sentence (late night, cold screen light)
> Extreme close-up of one eye and cheekbone of a young founder, lit only by the cold white light of a laptop screen just out of frame on
> the right. Tiny rectangles of the screen reflect in the eye. Every lash sharp; the rest of the face falls into black on the left.
> Late night, cool white and blue-grey. + style block

### 3 · It works while you sleep (night, indigo and magenta)
> Extreme close-up of a sleeping face on a white pillow, eyes closed, lips slightly parted. The only light is the soft glow of a phone
> lying face-up on the pillow just out of frame: deep indigo on the cheek, a thin magenta rim along the nose and lips. Calm, dreamlike,
> very dark. + style block

### 4 · Approve over coffee (morning, soft gold)
> Extreme close-up of lips touching the rim of a white ceramic coffee cup, a little steam rising, the tip of a thumb resting on a phone
> at the bottom-right edge. Low golden morning sun from the left grazes the lips and the cup; the rest falls into warm shadow.
> Morning, soft gold and cream. + style block

## When the images are ready
Save them as `frontend/public/landing/mcp/evening.webp`, `late.webp`, `night.webp` and `morning.webp` (quality 82, 2560 wide is
enough), replacing the current ones. The slider picks them up as they are. Until then it shows the current laptop and phone renders.
