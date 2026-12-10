# Design system: the square film

The film follows the reference film's structure, sizes and motion. Those values were measured from its frames and are
recorded in `tokens.json`. Everything you see in the film, though, is Diablo's own: the colours, type, mark, words,
demo system and sound. None of the reference's footage, frames, names, logo, words, interface, music, sound logo or
typeface is used. Its gradient orbs, iridescent spheres, wireframe globe and certification badges are left out.

The values below are the ones in the code: `remotion/src/film/theme.ts` (colour, type, surfaces), `motion.ts`
(easing), `geom.ts` and the scene files (sizes and positions), `config.ts` (words and timeline).

## Format

- 1080 × 1080, 30 fps, 60 s (1800 frames).
- The score runs at 120 BPM: a beat is 15 frames, a bar is 60. Scenes start on beats.
- Title-safe margin is 65 px (6 %).
- The caption band is y 966–1026. The truth tag sits in the top right title-safe corner (65 px from the right and
  from the top).

## Colour

One maroon does all the work, the way the reference uses one dark ink. Colour appears only in small marks.

| Token | Value | Use |
|---|---|---|
| page | `#F5EFE4` | The light page (the reference's off-white, in Diablo's cream family) |
| card | `#FFFCF7` | Cards, bars, chips. One small step lighter than the page, the same step as the reference's white cards on its page |
| tile | `#F9F4EB` | Tiles inside a card |
| maroon | `#550119` | Every line of text, every button and drawn line, the moment field |
| cream | `#FCF8EE` | The mark and type on maroon |
| muted | `#664650` | Secondary text, labels, numbers |
| pink | `#E2A4A6` | The chart's area, a disc |
| ochre | `#D1A249` | The marked point's ring, a disc. Text in ochre uses `#7D5A10` |
| rose | `#7A394C` | Code strings, the "Tests" chip |
| deep | `#28000A` | The field of the opening scenes |

- The moment field (`FIELD_BG`) is maroon with a gentle depth, from `#64061F` at the centre to `#3E0012` at the
  edges. It is flat colour with no glow, and it takes the place of the reference's three green gradient moments.
- The deep field (`DEEP_BG`) takes the place of the reference's dark opening.
- Contrast (WCAG):
  - maroon on the page 13.1:1
  - muted on the page 7.2:1
  - the counter's ochre text 5.5:1
  - cream on maroon 14.1:1

## Type

Two families, both under the SIL OFL (`licenses/`), both served from `remotion/public/fonts`.

- **Newsreader 500** for everything that is read.
- **Geist Mono 500** for what labels it: chips, labels, the tag and code.

| Style | Size | Where |
|---|---|---|
| word | 124 px, −0.02 em | "Diablo" beside the mark (scene A) |
| display | 112 px, −0.02 em | The demo sentence typed large (scene D) |
| caption | 40 px | The captions |
| title | 36 px | Card and chart titles |
| row, bar | 33 px | Test rows; the prompt bar's text |
| node | 30 px | The agents' nodes, the tools' pills |
| card | 28 px | Plan rows, card text |
| code | 23 px | The code card (scene B) |
| chip, label | 24 px | Chips and small labels on the interface (Geist Mono's x-height at 24 px matches Newsreader's at 28 px) |
| tag | 28 px, sentence case | "Preview · Demo data" |

## Surfaces

- **Cards** have a radius of 22–30 px, a soft warm shadow (`SHADOW`, maroon at 5–7 %) and no border.
- **The chat card on the field** is cream at 9 % with a 1.5 px cream line at 30 %. No blur.
- **Grain** is fine monochrome grain at 3 %, a new pattern every frame, in normal blending so it is as strong on
  maroon as on the page.
- There are no glows, gradients on type, particles or lens effects.

## Sizes (the reference's, scaled ×1.5 to 1080)

| Piece | This film | Reference (×1.5) |
|---|---|---|
| Prompt bar | 920 × 140, radius 46; button 68 | 849 × 108, radius 44; button 69 |
| Plan card | 880 wide, rows 64 apart | 921 × 488, radius 22 |
| Node | 84 tall, radius 30 | 84 tall, radius 30 |
| Channel tile | 116, radius 34 | 108, radius 33 |
| Topic circle (largest) | 400 | 364 |
| Test rows | 130 apart | 145 apart |
| Files card | 920 × 470, radius 28 | 944 × 465, radius 43 |

## Motion

- **One continuous camera.** There is one hard cut, at frame 75, where the reference has its own at 2.33 s. Every
  other change is a morph or a camera move. The hand-offs:

  | Frames | What turns into what |
  |---|---|
  | 75–225 | the pill → the code card → the square |
  | 225 | a fly through the square to the page |
  | 262 | the typed line → the prompt bar |
  | 288 | the bar → its button |
  | 295 | the button → the plan |
  | 346 | the plan's first row → the "Front desk" node |
  | 612 | the WhatsApp tile → the chat field |
  | 645 | the pill → the first message |
  | 720 | the chat card → the first topic's circle |
  | 781–793 | the marked topic → the chart's last point |
  | 870 | the point → the alert card's chip |
  | 948 | the bar → the line of scene O |
  | 1255 | the files card → a circle |
  | 1320 | that circle → the field |
  | 1440 | the field → the sentence's circle |
  | 1650 | the bar → its button |
  | 1680 | the button → the bull (a hard cut on the beat, not a morph) |
- **Easing** (`motion.ts`). Three curves are measured from the reference, three are general.

  | Name | Curve | Source and use |
  |---|---|---|
  | step | 0.8, 0, 0, 1 (0.7 s) | measured: a list advancing one row |
  | settle | 0.2, 0.8, 0.5, 1 (0.55 s) | measured: coming to rest |
  | drift | 0.1, 0.4, 0.1, 1 (0.8 s) | measured: easing to rest after a morph |
  | enter | 0.16, 1, 0.3, 1 (12 frames) | general |
  | exit | 0.7, 0, 0.84, 0 (8 frames) | general |
  | camera | 0.65, 0, 0.35, 1 | general |
- **Blur while changing shape.** As in the reference, elements blur only while they change shape: for a few frames
  at the turn of a morph.
- **Motion blur.** The final render uses a 180° shutter. Each frame averages as many instants as its measured speed
  needs: 1 when nothing moves, up to 64 where the code card grows out of its pill (`scripts/motion_blur.py` →
  `src/film/shutter.ts`). On the two hard cuts the shutter opens at the cut.
- **No shakes, flashes or scale pumps.** The two sound "hits" land on the dive's landing in the field (630) and on
  the hard cut from the grown button to the bull (1680).

## Words on screen

- **Captions** carry the script, so the film works with the sound off.
  - One line at a time, Newsreader 40 px, centred in the caption band.
  - Words come in 3 frames apart and each rises over 9 frames. The line leaves whole over 7 frames.
  - Maroon on the page and cream on a field. `fieldAt` in `Film.tsx` says, frame by frame, which ground the caption
    and the tag are on.
- **The truth tag.**
  - "Preview · Demo data", whole, from frame 78, when the drawn interface appears. Geist Mono 28 px, sentence case.
  - Where a shape with the other ground covers it (the dive's tile, the page opening out of the chat, the maroon
    circle pushing in, the closing iris), the part inside is drawn in that ground's colour (`FieldShape` in `ui.tsx`).
  - The tag leaves at frame 1650, before the empty bar and the end card, which make no claims.
- **The demo system** is a fictional clinic. Every count, chart and conversation is demo data.
- **Channels** are text labels with glyphs drawn for this film. No third-party logos.

## Mark and end card

- The bull is traced from the icon supplied for this film (`Mark.tsx`). The wordmark is set in Newsreader.
- The end card stacks:
  - the mark and the wordmark
  - the line "Your own AI agents and infrastructure, built from one sentence."
  - a maroon "Build yours" pill

## Sound

- Everything is synthesized in code (`scripts/audio/make_audio.py`): no samples, and nothing from the reference.
- The score runs at 120 BPM: pads, a sub-bass, plucked arpeggios, a light kick, clap and hats.
- Interface sounds (keys, clicks, toggles, bells, soft thumps) are placed on the picture's cues (`build/cues.json`,
  from the same `config.ts`).
- The mix is set to −14 LUFS; the limiter's true-peak ceiling is −1.8 dBTP, so the AAC encode stays under −1 dBTP. A
  version without music keeps the interface sounds at their level in the mix.
