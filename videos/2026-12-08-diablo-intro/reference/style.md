# Introducing Diablo: style

The design system of the 40.5 s film (v3), written down so the next piece (a deck, a site, a cut-down) can match it.

**Sources:**
- Every value lives in code: `remotion/src/diablo/theme.ts`, `layout.ts`, `motion.ts`, `camera.ts`, `Page.tsx` and `config.ts`.
- `reference/tokens.json` is a copy of those values, written from the code by `remotion/scripts/tokens.mjs`.
- The sound lives in `scripts/audio/make_audio.py`.

**How the look was set:**
- v3 takes its design language from the client's own two-minute explainer film:
  - its palette and type;
  - the textured half-square tiles;
  - the curve with the bull standing on it;
  - the cream cards with a pink hard shadow;
  - the mono labels, the section label top right and the truth tag;
  - the caption line;
  - the end-card lockup.
- It was measured from the explainer's frames at 1920×1080, not guessed:
  - colours are the exact pixel values of flat areas (the page, the end field, card borders and shadows, the tiles);
  - type is matched on measured glyph widths: the mono is Geist Mono, and the serif matches Newsreader Medium;
  - positions and sizes are in pixels;
  - the curve is a cubic fitted to its horizon.
- **Our own:**
  - The story, words and data: one sentence, then Diablo builds the whole system, real code you own, tested, live, changed the same way.
  - The liquid glass on the pieces of the system Diablo builds.
  - The energy: kinetic text, the timeline on the beat, the camera, the score and the dive into the end card.
- **Not used:** none of the explainer's script, voice, music, scenes, data or frames. Its tiles' labels are replaced by our story's (System, Tests, Version).
- The maroon and cream match the Diablo logo (#55021A against the explainer's #550119: the same colour within rounding).

## Colour

| Token | Hex | Role |
|---|---|---|
| field | `#FCF8EE` | The page: the whole film until the end card |
| paper | `#FCF8F0` | The label boxes on the tiles |
| **maroon** | `#550119` | Every line of text and every line drawn; the end-card field. 14.1:1 on the page |
| maroonDeep | `#3E0012` | Depth in the end-card field |
| rose | `#7A394C` | Strings in code, details. 7.9:1 on the page |
| muted | `#664650` | The section label, the truth tag, line numbers. 7.7:1 on the page |
| pink | `#E2A4A6` | The cards' hard shadow; in the tile textures. Never text (2.0:1) |
| ochre | `#D1A249` | Inside the tiles only. Never text |
| deep | `#28000A` | Inside the tiles only (the waves) |
| cream | `#FCF8EE` | The mark and type on maroon. 14.1:1; the end card's mono lines use it at 78 % and 86 % (8.8:1 and 10.5:1) |

**Rules:**
- One ink: maroon carries all the text and every line. There is no grey and no black.
- Pink, ochre and deep give the tiles texture and the cards their shadow. They never carry meaning on their own.
- Text on maroon is cream.

## Type

**Newsreader**, for what is read (Medium 500):
- captions at 52 px, centred on x 1120 with the baseline on y 965;
- the hook at 128 px, tracking −1.5 %;
- the prompt at 36 px on a 46 px line;
- agent names at 30 px;
- body at 28 px (the sentence chip, the chat);
- the tests count at 72 px;
- slab names at 24 px;
- the name on the end card at 150 px.

**Geist Mono**, for what labels it (Medium 500, upper case):
- labels at 26 px: the section label and the truth tag (muted), the end card's tagline (cream);
- the row labels at 20 px;
- tool and file chips at 22 px;
- "Introducing" at 24 px, tracked 0.2 em.

**Code** is Geist Mono Regular at 25 px on a 38 px line. A mono character advances 0.6 em, so a label's width is known without measuring.

**Kinetic text:** every word rises out of its own line (12 frames, 2 frames apart) and leaves upwards the same way. The name on the end card rises letter by letter.

**Copy:**
- Digits, sentence case, no exclamation marks.
- Use: one sentence, build, test, live, your own, real code.
- Never use: LLM, evals, orchestration, pipeline, revolutionary, seamless, unlock, "the future of".

Both families are under the SIL Open Font License (`licenses/`).

## The page

The page stays still while the world camera moves the system over it. Only the shot camera (the two punches and the dive) moves it. Glass bends what it draws. While the dive is still slow, the page clears for the Live pill (see *The dive*).

**The curve:**
- One maroon line, 2.75 px, across the frame.
- y = 648.991 + u(−384.546 + u(389.738 − 6.034u)), with u = x / 1920.
- Lowest at x 960 (y 553.4); y 649 at the left edge and 648 at the right.

**The tiles:**
- Three half-square tiles down the left: 2 × 2 cells of 116 px each, in a column at x 140–380.
- One cell is missing until it is earned.
- Each has a mono label in a paper box.
- In the dive they fold away cell by cell (see *The dive*).
- Their textures are drawn in code from seeded noise, and they tell our story:

| Tile | Texture | How it changes |
|---|---|---|
| System | A tangle | Orders itself once the system is built; takes a ✓ when it goes live |
| Tests | A halftone | Fills as the tests pass, then shows 40 |
| Version | Waves that flow (each swell turns a whole number of times in 8 s, so the loop has no seam) | Shows 1 when live, 2 after the change |

**The bull:**
- The whole Diablo mark standing on the curve, 205 px tall, with its tail's tip on the line at x 1615.
- It rises out of the curve when Diablo starts to build (frame 154), blinks now and then, and sinks back into the curve as the dive begins (962).

**The section label:**
- Mono 26, muted, top right, its right edge at x 1798.
- It names the step: Describe, Build (on the send), Test, Go live, Change.
- Each change deletes the old word a character a frame, then types the new one. The cursor blinks for a moment after the last letter, then goes.
- As the dive begins (960) it deletes itself, and nothing is typed after it.

## Cards and chips (the explainer's)

**Card:** the page's cream, a 3 px maroon border and a pink hard shadow 10 px down and right. No radius and no blur.
- Used for the plan, the code, the tests panel and the chat.
- It enters up and in with its shadow growing under it, and leaves to the right.

**Chip:** a 2 px maroon border round a mono label in caps, 16 px each side.
- Used for the tools and the proof note under the curve.
- The knowledge files are solid maroon chips with cream text.

## Glass (ours, built in CSS, no Apple assets)

Glass marks the pieces of the system Diablo builds. The explainer's cards carry what you read about it.

Every glass surface has:
1. **Frost.** A real backdrop blur: σ 12–14 behind text, 1.5 on the clear knowledge chamber.
2. **Refraction.** The outer edge shows a copy of the page (the curve, the tiles, the bull) scaled about the glass centre, so a line passing under the rim bends by up to `bend` px.
3. **One light from the top left.** A 1.25 px white rim on the lit edges, a soft sheen and a faint maroon inner shadow on the far side. When light passes through a piece (an agent at work, the change), its sheen brightens inside the piece only: never a halo.
4. **Tint, hairline and shadow.** A tint whiter than the page, a maroon hairline and maroon-tinted contact shadows: the page has no grey in it, so neither does the glass.

| Kind | Tint | Frost | Bend | Used for |
|---|---|---|---|---|
| card | white 46 % | 12 | 11 | The prompt bar, the agents, the second bar |
| clear | white 14 % | 1.5 | 13 | The knowledge chamber |
| slab | white 56 % | 14 | 9 | Infrastructure, under the curve |
| maroon | maroon 95 % | 8 | 6 | Go live, the Live pill |

**Rules:**
- Never set opacity or filters on an ancestor of glass: the blur would stop seeing the page.
- Never put glass on glass.
- Glass sits over the page, where it has the curve, the tiles and the bull to bend.

## Grain

- Monochrome triangular noise at 3.5 % in normal blending, the same amount on every colour. On the maroon, whose green is almost zero, the darker half of the noise clips in that channel, so the end card measures smoother than the page (`qa/measurements.md`).
- A new seeded pattern every frame, drawn at 960×540 and scaled up, outside both cameras.
- The motion blur averages the picture, never the grain: each frame gets one fresh pattern at full strength.
- Its measured strength in the master is in `qa/measurements.md`.

## Motion

| Move | Curve | Frames at 30 fps |
|---|---|---|
| Entrance | `cubic-bezier(0.16, 1, 0.3, 1)` | 12 (each word 12, 2 frames apart) |
| Camera | `cubic-bezier(0.65, 0, 0.35, 1)` | 20–40 |
| Snap (the camera on the send) | `cubic-bezier(0.05, 0.75, 0.1, 1)` | 14 |
| Exit | `cubic-bezier(0.7, 0, 0.84, 0)` | 8 (words 1.5 frames apart) |
| Line drawn to its slot | Entrance curve | 9, starting 6 before the piece lands |
| Springs | Critically damped, no overshoot | |

**Timing:**
- Everything is timed from the frame number at 120 BPM: one beat is 15 frames, one bar 60. Frames 0–29 are a two-beat pickup, so bar 1 starts on frame 30.
- Landings fall on beats; the tool cascade speeds up inside one beat.
- Mono text types a character a frame.

**The world camera** moves the system over the still page:
- It pushes in on the bar while the sentence is typed (to 1.14×) and snaps back on the send.
- On the build it pushes in to 1.15–1.165×. The curve passes behind the opaque tool chips and clears the knowledge label.
- It tilts down to the infrastructure (1.12×), so the curve runs between the knowledge and the infrastructure label.
- It pulls out to the complete system at frame 370.
- For the proof it moves the system left at 62 %, to make room for the tests, Go live and the chat.
- Every key keeps the system right of the tiles and above the truth tag. Moves are eased in log zoom, so a push reads as a steady dolly.

**The shot camera** moves the whole frame, page and all:
- a 2 % punch on the send;
- a 3 % punch on the Go live tap;
- the dive: from frame 960 it closes on the Live pill, slowly and then faster and faster (zoom e^(ln 26 · d⁴), to 26×), until the pill's maroon fills the frame and becomes the end card.

**The dive** clears the page for the Live pill while it is still slow, farthest from the pill first, so only the pill is left when the zoom gathers speed:

| Frame | What goes |
|---|---|
| 960 | The section label deletes itself |
| 962 | The bull sinks back into the curve |
| 966 | The version chip leaves to the right |
| 970, 973, 976 | The tiles fold away cell by cell (System, Version, then Tests beside the pill): each cell closes on its centre, the left column first, 2 frames apart |
| 978 | The system dims to nothing over 14 frames, as it dimmed for the code flips |
| 990 | The curve fades |

The pill, the truth tag and the statement stay. Clearing the page keeps the dive inside the flash limit: the tiles, the bull and the system's maroon cells would otherwise sweep past the frame's edges several times a second as the zoom speeds up.

**Motion blur:**
- Every frame is the average of several instants spread evenly over half a frame, centred on the frame (a 180° shutter).
- How many depends on how fast the picture moves at that frame, so that the instants never land more than 2 px apart: 1 on a still frame, up to 64 in the send and the dive. The 1215 frames take 6546 instants.
- The speed is measured, not guessed. It is the largest of:
  - optical flow between neighbouring frames (OpenCV DIS on edges, checked forwards and backwards);
  - the camera, kinetic-text and other slide speeds computed from the code (`remotion/scripts/screen-speed.mjs`), which catch moves the flow cannot see: words and plan rows leaving through their masks, the tiles' digits, the bull rising and sinking, the tiles' cells closing, the version chip fading out, the ring drawing;
  - the corners of the two pieces that flip to show their code, from the same code. They move fastest edge-on, where the flow loses them.
- `scripts/motion_blur.py` writes the schedule to `remotion/src/diablo/shutter.ts`; `remotion/scripts/render.mjs` renders the instants and `remotion/scripts/mix-frames.py` averages them.

**Pieces and statements:**
- Pieces land in real slots with drawn lines; nothing floats.
- At most three things move at once. The one exception is the build cascade, which accelerates and then rests.
- Statements hold at least 0.8 s; the end card holds for over 3 s.
- A statement rises only once the one before it has gone, so two never share the line.
- The hook is settled before frame 0, so the first frame, which a deck shows before it plays, reads whole; the camera's push keeps that frame moving.
- A counter shows whole frames' values only: every instant of a blurred frame shows the same number.

**Three whole-frame hits only:**
- the send (frame 150, the downbeat of bar 3);
- the Go live tap (750, bar 13);
- the mark landing on the end card (1050, bar 18).

**Never:** particles, glow, glitch, a generic HUD, bounce, or decorative transitions.

## Layout

**Canvas:** 1920×1080. Title-safe is the central 90 % (x 96–1824, y 54–1026).

**The explainer's grid:**

| Element | Where |
|---|---|
| Tiles | The left column, x 140–380 |
| Content | From x 500 |
| Section label | Right edge at x 1798, near the top |
| Curve | Crosses the frame at y 554–649 |
| Truth tag | Cap top at (500, 800) |
| Captions | Centred on x 1120, baseline y 965 |

**The system:**
- It sits at x 500–1410 (centre 955), one row per layer.
- Each row has a mono label 12 px above it.
- Lines run straight in the gaps: vertical between rows, horizontal within a row.

| Row | y | |
|---|---|---|
| agents | 248 | three glass cards, 290 × 80 |
| tools | 378 | four chips, each under the line from its agent |
| knowledge | 472 | the clear chamber with three file chips |
| infrastructure | 640 | five slabs, under the curve |

**Other pieces:**
- The plan card is 910 × 312 at (500, 216), above the curve.
- From the proof onwards the system sits at screen x 480–1045. The right slot (x 1085, y 104, 480 × 436) holds the tests, Go live, the chat and the second sentence, clear of the bull (x ≥ 1589) and above the curve.
- The Live pill (184 × 50) docks under the system at (480, 500), between it and the curve; the dive closes on its centre.

## End card

The explainer's lockup, with our words:
1. The Live pill's maroon, grown to fill the frame, is the field: flat, with no light, spotlight or vignette on it (only the grain).
2. The whole mark (200 px tall, cream) flies in towards the camera and brakes, centred on (960, 300).
3. A cream ring (radius 140, 2.5 px) draws clockwise from the top round it.
4. "Introducing" types on in mono (24 px, 0.2 em tracking, cream at 78 %).
5. "Diablo" rises letter by letter under it (Newsreader Medium, 150 px, baseline 640).
6. "Your own AI agents and infrastructure" types on in mono (26 px, cream at 86 %).
7. The caption line, where the captions were all film long, says "From one sentence." in cream.
8. The card holds for over 3 s while it drifts 3 % closer.

## Truth labels

**The tag:**
- "Preview · Demo data" sits where the explainer keeps its own truth tag: under the content, left, mono 26 in muted.
- "Preview" is there from the first frame: the product interface is shown as a preview.
- "· Demo data" types on with the plan (frame 163), because the counts (agents, tools, 40 tests) are demo values.
- It steps aside for frames 238–326, while the build camera brings the infrastructure label down to where it sits, and comes back once that label is clear.
- In the dive it keeps its place on the screen (the shot camera's move is undone for it), under the Live pill, until the pill's maroon grows over it (frame 1044). It never zooms into the caption line.

**What is fictional:** all companies, people and conversations (a clinic, a patient booking a visit on Friday).

**Integrations** are text labels with glyphs drawn in code. There are no third-party logos, and no glyph traces one: WhatsApp is a plain phone outline.

**Removing the tag:**
- Do it once it is confirmed what is live and which numbers are real.
- The strings are `TEXT.preview` and `TEXT.demo` in `config.ts`; the `Header` component in `Page.tsx` shows them.

## Logo

**The mark:**
- Traced from the client's app icon with potrace, to `MARK_PATH` in `remotion/src/diablo/Mark.tsx`, with 99.6 % overlap with the icon.
- The icon crops the mark: its big horn runs off the top and its tail off the bottom. The explainer shows the whole mark, so the two tips (`MARK_TIPS`) are rebuilt from its frames: the horn rises 16.7 units above the icon and the tail ends 6 units below it.
- The source JPEG is not in the repository; the traced paths are.

**How it is shown:**
- Always whole: on the page as the bull (maroon, with cream eyes), and on the end card in cream inside a cream ring.
- The ring is wide enough to clear the horn and the tail.

**Swapping in the master artwork:** replace `MARK_PATH` and `MARK_TIPS` with the paths from the master SVG.

## Sound

**The score:**
- Written in code: 120 BPM house in F major, one chord a bar (Fmaj9, Dm9, Bbmaj9, C9sus4), with a Gm9 – C9sus4 – Fmaj9 cadence into the end card.
- Every voice is synthesized:
  - drums: kick, clap, open and closed hats, shaker, rim, snare rolls and cymbals;
  - an offbeat bass, a pad that pumps with the kick and a felt/glass key arpeggio;
  - FM bells on the moments that matter.
- The end motif rises C, F, A: the mark lands, the ring draws round it, the tagline. The name's letters sparkle in between, panned across the name.
- No samples, loops or outside recordings.

**Arc:**
- The typing (bars 1–2): a muffled kick, quiet hat ticks, long bass notes and a dark pad.
- One empty beat and a reversed cymbal, then the whole groove drops on the send.
- The build adds layers: the arpeggio in eighths as the plan unfolds, sixteenth hats from the infrastructure layer, arpeggio sixteenths from the code flips, a shaker under the tests.
- Go live: a two-beat snare roll with no kick or bass, and the groove comes back on the tap.
- The dive: a six-beat build (the roll, a riser, the pad's filter opening, a reversed swell), cut to a tenth of a second of silence just before the hit.
- The end card: a crash, and Fmaj9 over a low F under the bells.

**Interface sound:**
- Dry, quiet, one designed sound per reveal: keys, glass tocks, paper, slabs and short air.
- Pieces land on the kick, so their sounds keep out of its low end.
- Repeats alternate variants and step down in level.
- Each cue is placed by measurement, a set number of LU over or under the music at that moment (the table is in `qa/measurements.md`).
- The three hits are low whoomps and a boom on F1, in the chord under each; the second send is a small whoomp on B♭1.

**Master:** −14 LUFS integrated, true peak at or under −1 dBTP, AAC 320 kbps 48 kHz. The measured loudness range and peak are in `qa/measurements.md`.
