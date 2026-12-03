# Model-style portraits for the problem and fix cards

Three AI-generated portraits (nobody real) for the creators in the Discover, Reach and Track cards. Make them in the same
tool you used for the hero portrait so the light and grade match, then drop the files here (replace the current ones):

| File | Who | Used for |
|---|---|---|
| `frontend/public/landing/avatars/a1.jpg` | Noah Kim, the biggest account | first row of Discover |
| `frontend/public/landing/avatars/a2.jpg` | Leo Martin | second row of Discover |
| `frontend/public/landing/avatars/a4.jpg` | Maya Chen, the best fit | top row of Discover, the email, the post in Track |

Square, 512×512 or larger, JPG or WebP (keep the names, or tell me and I will rename), face and shoulders, head centred with a
little room around it: they are shown as small circles (18 to 28 px), so the face must be large in the frame.

## Prompts (paste as they are; change the tool's aspect ratio to 1:1)

**Maya (a4)**
> Studio portrait of a woman in her late twenties, fashion-model looks, natural skin with visible texture, soft dark hair
> pulled back, calm confident expression, looking at the camera, shoulders and head centred, soft key light from the left,
> neutral warm-grey seamless background, shallow depth of field, 85mm lens, editorial photography, high detail, no text, no logo

**Noah (a1)**
> Studio portrait of a man in his early thirties, model looks, short dark hair, light stubble, relaxed half smile, looking at
> the camera, head and shoulders centred, wearing a plain charcoal crew-neck, soft key light from the right, neutral warm-grey
> seamless background, 85mm lens, editorial photography, natural skin texture, no text, no logo

**Leo (a2)**
> Studio portrait of a man in his late twenties, model looks, curly light-brown hair, clean-shaven, friendly neutral
> expression, looking at the camera, head and shoulders centred, plain off-white shirt, soft diffused window light, neutral
> warm-grey seamless background, 85mm lens, editorial photography, natural skin texture, no text, no logo

Tips: ask for "no watermark", keep the three on the same background colour and the same light direction family so the
cards look like one set, and avoid heavy retouching (the cards are dark and small, so over-smooth skin looks fake).

---

# Images the cards still need (owner generates, I fit them)

## The post thumbnail (`frontend/public/landing/posts/cold-plunge.jpg`)
Shown as the reel still in the email and in the Track card (cropped to 3:2 in the email and to 9:7 in Track, so keep the
subject centred). Until it exists a drawn placeholder (`cold-plunge.svg`) shows. Vertical 4:5 or 9:16, at least 900 px wide, JPG.

> Vertical social-video still of a cold plunge at dawn: a woman seen from behind, shoulders and dark hair above the water,
> sitting in a wooden outdoor tub on a foggy forest hillside, cold blue-grey light, breath mist rising, soft sunrise glow on
> the right, calm cinematic mood, shallow depth of field, natural film grain, photographic realism, no text, no captions,
> no watermark, no logo

## Optional: a second still for variety (not wired yet: say so and I will use it in the Track card) (`frontend/public/landing/posts/` any name; tell me and I will wire it)
> Overhead-angled social-video still of an ice bath with floating ice cubes and a hand lifting a stopwatch, cold teal light,
> clean modern bathroom or deck, shallow depth of field, photographic realism, no text, no watermark

Anything else you want to look real later (brand logos for the spam senders, a product screenshot), ask and I will write the
prompt rather than draw a placeholder.

---

# Everything in the problem and fix scene that is not real yet

| What | Real or not | What to do |
|---|---|---|
| The three creator portraits | real (yours) | done: `avatars/a1.png`, `a2.png`, `a4.png` |
| YouTube, Instagram, LinkedIn, X marks | real (Simple Icons) | done |
| The reel still (email and Track card) | drawn placeholder | generate `posts/cold-plunge.jpg` (prompt above) |
| The three spam senders' logos | letters in boxes | generate `brands/nova.png`, `pulse.png`, `orbit.png` (prompts below), square, 256 px or more |
| Names, handles, numbers (952k, 48k, 92, $140, 1.2M, 4.8k, +38) | invented, labelled as examples | fine for a landing page; say so if you want a footnote "Example data" |
| The product windows themselves | drawn in code | the honest upgrade is a real screenshot of the app (see the end of this file) |

## Spam sender logos: `frontend/public/landing/brands/` (square, flat, no text beyond the mark)

These are fictional agencies, so ask for original marks (no real brand), on a solid background, because they show as
28 px rounded squares.

**nova.png (Nova Studio)**
> Minimal modern logo mark for a fictional creative agency called Nova Studio: a clean four-point star in white on a deep
> navy rounded-square background, flat vector style, centred with generous padding, no text, no gradient, no shadow, app-icon
> proportions, 1:1

**pulse.png (Pulse Labs)**
> Minimal modern logo mark for a fictional tech lab called Pulse Labs: a single clean heartbeat line forming a rounded "P",
> bright coral on an off-white rounded-square background, flat vector style, centred with generous padding, no text, no
> gradient, no shadow, app-icon proportions, 1:1

**orbit.png (Orbit Co)**
> Minimal modern logo mark for a fictional marketing company called Orbit Co: a small solid circle with one thin ring orbiting
> it, white on a dark forest-green rounded-square background, flat vector style, centred with generous padding, no text, no
> gradient, no shadow, app-icon proportions, 1:1

## Real screenshots instead of drawn windows (only if you want the most real result)
The five product windows are drawn from boxes so they can animate. If you would rather show the real app, take one clean
screenshot per card from the running app in dark mode (Discover results list, a creator's price panel, the platform picker,
an outreach draft, the post tracking view), crop to 320×200 at 2x (640×400), and send me the files. I would then build the same
step-by-step reveal over them with masks, but it is more work and less crisp than the drawn version, so I recommend keeping
the drawn windows unless the real app screens are polished.

---

# Real reels for the statement (the feed of three reels)

The feed plays real video when a file exists, a still when only an image exists, and otherwise a crop of the cold-plunge still
with a slow push-in. Drop files into `frontend/public/landing/posts/` with exactly these names:

| File | What it is | Needed |
|---|---|---|
| `cold-plunge.jpg` | reel 1 still (Maya), already there | done |
| `reel-1.mp4` | reel 1 as video | optional |
| `reel-2.jpg`, `reel-2.mp4` | reel 2 (Leo, "Day 12") still and video | still first |
| `reel-3.jpg`, `reel-3.mp4` | reel 3 (Noah, "Sunrise") still and video | still first |

Videos: 9:16, 720×1280, 5 to 8 seconds that loop cleanly, H.264 MP4, no audio, under 3 MB each (they play muted and
only while their reel is on screen). Make the still first, then ask the video tool to animate that still (image to video), so
the two match.

**reel-2.jpg (Leo, "Day 12")**
> Vertical 9:16 social-video still: a man in his late twenties on a morning run across a quiet city bridge at sunrise, seen
> from behind and a little to the side, soft golden light, light mist over the river, shallow depth of field, cinematic,
> photographic realism, natural film grain, no text, no captions, no logo, no watermark

**reel-3.jpg (Noah, "Sunrise")**
> Vertical 9:16 social-video still: a small balcony at dawn, a ceramic coffee cup with rising steam on the rail in the
> foreground, soft out-of-focus hills and a glowing orange sun behind, calm mood, shallow depth of field, photographic
> realism, natural film grain, no text, no captions, no logo, no watermark

**Video (use with each still, image to video)**
> Animate this still as a 6-second seamless loop: very slow handheld push-in, gentle natural motion only (steam rising,
> water rippling, light shifting), no cuts, no zoom jumps, keep the framing and colours identical to the still, 9:16, no
> text, no audio

**Cold plunge (reel 1) video**
> Animate this still as a 6-second seamless loop: slow push-in toward the woman's back, steam drifting across the water,
> ice cubes bobbing, a soft shimmer of sunrise light on the water, no cuts, keep the framing and colours, 9:16, no audio

## Hands for the iPhone (next round, not wired in yet)

The phone is drawn in code (`Phone` in `Statement.tsx`), so the hands are two transparent PNGs that sit over it. Generate them
as one pair so the skin, light and scale match, then drop them in `frontend/public/landing/hands/`. The phone is
about 0.24 of the dial's width wide and 0.72 of its height tall; I will line the hands up from your files.

| File | What it is |
|---|---|
| `hand-hold.png` | the hand holding the phone from the lower right: palm and fingers behind the phone, the phone's own area left empty (transparent) |
| `hand-thumb.png` | one thumb, pointing up and to the left, that taps the heart on the Likes stage |

Ask for a transparent background (PNG with alpha, or a plain green background that you remove). Same prompt style for both:

**hand-hold.png**
> Photographic right hand holding a smartphone, seen from the front, fingers wrapped around the left edge and the palm and
> heel of the hand cupping the back and lower right, the phone itself invisible (clean empty rectangle where the screen
> would be), soft natural daylight from the upper left, warm neutral skin tone, short clean nails, no ring, no watch, sharp
> focus, isolated on a transparent background, 4:5 portrait, no text, no logo

**hand-thumb.png**
> Photographic thumb and the edge of a right hand reaching in from the lower right toward the upper left as if tapping a
> screen, pointing at one spot, same skin tone and lighting as the holding hand, isolated on a transparent background,
> square, no text, no logo

## Statement pill icons (landing page, three pills)

Three small icons sit on the tinted pills of the statement sentence: `frontend/public/landing/statement/icon-views.png`, `icon-likes.png` and `icon-signups.png`.
The signups one is on the dark pill that grows to fill the screen, so make it at 2048 x 2048. The others can be 1024 x 1024.

The three icons are done and in place. Note for next time: generators draw a fake checkerboard instead of real transparency, so ask for a flat solid background (pure black or pure green) rather than "transparent"; the subject can then be cut out cleanly.

Shared style: minimal, premium, one single centred symbol, flat front view, plenty of empty space around it (the symbol fills about 60% of the square), frosted cream-white glass (or soft matte porcelain) with a very subtle inner light and a very soft shadow, no outline colours, no gradients in the background, no text, no logo, no watermark.

**icon-views.png**
> A minimal abstract eye symbol: a thin almond-shaped outline with one solid round iris in the middle, single centred symbol, flat front view, frosted cream-white glass, very subtle inner light, very soft shadow, premium and minimal, plenty of empty space around it, transparent background, square, no text, no logo, no watermark

**icon-likes.png**
> A minimal abstract heart symbol with perfectly smooth rounded curves, single centred symbol, flat front view, frosted cream-white glass, very subtle inner light, very soft shadow, premium and minimal, plenty of empty space around it, transparent background, square, no text, no logo, no watermark

**icon-signups.png** (this one grows to fill the screen)
> A minimal abstract user-with-plus symbol: a simple round head above a smooth shoulder arc, with one small plus sign at the lower right, single centred symbol, flat front view, frosted cream-white glass, very subtle inner light, very soft shadow, premium and minimal, plenty of empty space around it, transparent background, square, 2048 px, no text, no logo, no watermark

## Journey section (landing section 3): creators, post stills, teammates
Placeholders are in `frontend/public/landing/creators/` (copies of existing images). Replace the files and keep the names. Same
tool and grade as the portraits above. Nobody real. No text, no logos in any image.

| File | Who | Shape |
|---|---|---|
| `tomas.png` | Tomás Reyes, developer YouTuber | square, 512 px+, head and shoulders |
| `nia.png` | Nia Okafor, tool reviewer | square, 512 px+ |
| `jonas.png` | Jonas Brandt, builds in public | square, 512 px+ |
| `tomas-post.jpg` | his video "My 3am outage, and what I use now" | 4:5, 900 px wide |
| `nia-post.jpg` | "Five tools I'd pick again" | 4:5, 900 px wide |
| `jonas-post.jpg` | "Week 12: our uptime numbers" | 4:5, 900 px wide |

**Post stills** (photographic, calm, minimal, warm daylight or soft lamp light, shallow depth of field):
- Tomás: a developer's desk at night, one monitor with a dark dashboard of green and red status lines, a mug, a phone lighting up.
- Nia: a solo founder in a bright room reviewing a tool on a laptop, notebook and pen beside it.
- Jonas: a person screen-recording code at a tidy desk with a coffee, a second screen with a small line chart.

**Portraits:** same prompt style as Maya above: shoulders and head centred, soft key light, plain warm-grey seamless background, natural skin. Tomás: man, early thirties, short dark hair, relaxed. Nia: woman, mid thirties, curly hair, warm smile. Jonas: man, late twenties, light stubble, glasses.

Optional (the two teammates in the sharing animation use initials today): Maya (co-founder) and Leo (marketing), same style, square.
