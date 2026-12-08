# Introducing Diablo: style

The design system of the 40.5 s film, written down so the next piece (a deck, a site, a cut-down) can match it.

**Sources:**
- Every value lives in code: `remotion/src/diablo/theme.ts`, `layout.ts`, `motion.ts` and `config.ts`.
- `reference/tokens.json` is a copy of those values.
- The sound lives in `scripts/audio/make_audio.py`.

**How the look was set:**
- Nothing was measured from a reference film. The brief waived that step.
- The film follows the design language the brief asked for: light warm field, liquid glass, a camera that follows the build, pieces landing in slots on the beat.
- None of the reference film's footage, frames, names, interface, music or typeface is used.
- Maroon and cream are sampled from the Diablo logo.

## Colour

| Token | Hex | Role |
|---|---|---|
| stone | `#F5F2EF` | The field the whole film sits on |
| peach, rose, creamLight | `#F6D3BF`, `#F0CACA`, `#FBF1E3` | Soft atmosphere in the field, never behind text at full strength |
| surface | `#FFFFFF` | Paper cards (the plan, the chat) |
| ink | `#0C0A09` | Statements and interface text |
| body | `#4E4E4E` | Labels |
| muted | `#78726E` | Code punctuation and line numbers only (4.7:1 on paper) |
| hairline | `#E7E5E4` | Rules and dividers |
| **maroon** | `#55021A` | **The one accent**, see below |
| maroonDeep | `#350110` | Shadows under maroon |
| cream | `#FCF8EF` | Text and marks on maroon |

Maroon marks only what matters:
- the connection lines: straight, 2 px at 85 % so they read as maroon on the light field, vertical between rows and horizontal within a row, with no curves and no end dots;
- the status lights: small badges on the pieces' icons (as on an avatar), well away from where the lines leave the cards;
- Go live and the Live pill;
- the key number (40/40);
- the end-card field.

Nothing else is coloured. Text on maroon is cream.

## Type

- **Inter Display, Light 300**:
  - statements at 80 px;
  - the hook at 96 px;
  - tracking −2 %, sentence case, one line, at most 7 words;
  - each word rises out of its own line (12 frames, 2 frames apart) and leaves upwards the same way.
- **Inter Display, Medium 500**: the name on the end card at 168 px, tracking −3.5 %, rising letter by letter.
- **Inter**, interface text:
  - prompt 36 px;
  - node names 32 px (500);
  - chips 28 px (500);
  - labels 26 px (500, body colour);
  - small 22 px.
- **Geist Mono 25 px**: code, on a 38 px line.
- Copy uses digits and no exclamation marks.
- Use: one sentence, build, test, live, your own, real code.
- Never use: LLM, evals, orchestration, pipeline, revolutionary, seamless, unlock, "the future of".

Both families are under the SIL Open Font License (`licenses/`).

## Glass (built in CSS, no Apple assets)

Every glass surface has:
1. **Frost.** A real backdrop blur: σ 8–14 behind text, 2 on clear glass.
2. **Refraction.** A copy of the grid, scaled about the glass centre and shown only in the outer edge band, so lines bend by up to 16 px where the edge curves.
3. **One light from the top left.** A 1.25 px rim, bright on the lit edges and faint on the far ones. There is also a soft sheen and a faint inner shadow. When light passes through a piece (the change in shot 7, an agent at work in shot 6), its sheen grows brighter and reaches further across it for about half a second, inside the piece only: never a halo around it.
4. **Tint, hairline and shadow.** An 8–16 % white tint, a 0.5 px hairline (7–8 % ink) and a soft contact shadow (y 8–14, blur 24–34, 5–8.5 %).

| Kind | Tint | Frost | Bend | Used for |
|---|---|---|---|---|
| card | white 12 % | 12 | 10 | Agents, tools, panels |
| clear | white 8 % | 2 | 12 | The prompt bar |
| slab | white 16 % | 14 | 8 | Infrastructure |
| maroon | maroon 94 % | 8 | 6 | Go live, Live |

Rules:
- Never set opacity or filters on an ancestor of glass: the blur would stop seeing the field.
- Never put glass on glass.
- Glass sits over the field. Paper (white, three soft shadows) is used where text must be plain.

## Grain

- Monochrome triangular noise at 5.5 % in normal blending.
- A new seeded pattern every frame, drawn at 960×540 and scaled up.
- Measured in the master as the standard deviation of the frame-to-frame change in a still, empty patch, divided by √2: 2.2 levels on the light field and 2.0 on the end card (`qa/measurements.md`).
- The motion blur averages the picture, never the grain: each frame gets one fresh pattern at full strength.
- It ties the glass and the paper together and keeps the soft gradients from banding.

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

**Camera:**
- The world camera pushes in on the bar while the sentence is typed (to 1.14×), snaps back on the send, pushes in on the build (1.16×, with the row labels inside title-safe), tilts down to the foundation as the slabs lock in (1.2×), and pulls out to the complete system (frame 370), which holds as one readable diagram.
- For the proof it moves the system left at 70 % scale, to make room for the tests, Go live and the chat.
- The shot camera adds a 3 % punch on the Go live tap, and the dive: from frame 960 it closes on the Live pill, slowly and then faster and faster (to 26×), until the pill's maroon fills the frame and becomes the end card.
- Moves are eased in log zoom, so a push reads as a steady dolly.

**Motion blur:**
- Every frame is the average of several instants spread evenly over half a frame, centred on the frame (a 180° shutter).
- How many depends on how fast the picture moves at that frame, so that the instants never land more than 2 px apart: 1 on a still frame, up to 64 in the send and the dive. The 1215 frames take 6540 instants.
- The speed is measured, not guessed: the largest of
  - optical flow between neighbouring frames (OpenCV DIS on edges, checked forwards and backwards);
  - the camera and kinetic-text speeds computed from the code (`remotion/scripts/screen-speed.mjs`), which catch moves the flow cannot see, such as words leaving through their masks;
  - the corners of the two pieces that flip to show their code, from the same code. They move fastest edge-on, where the face changes from front to back and the flow loses them, so the edge-on frames take 45–55 instants.
- `scripts/motion_blur.py` writes the schedule to `remotion/src/diablo/shutter.ts`; `remotion/scripts/render.mjs` renders the instants and `remotion/scripts/mix-frames.py` averages them.
- Fast moves (the snap, the cascade, the dive) smear the way a camera would; still frames stay sharp. The grain is not blurred.

**Pieces and statements:**
- Pieces land in real slots with drawn lines; nothing floats.
- At most three things move at once. The one exception is the build cascade, which accelerates and then rests.
- Statements hold at least 0.8 s; the end card holds over 2 s.
- A statement rises only once the one before it has gone, so two never share the line.
- The hook is settled before frame 0, so the first frame, which a deck shows before it plays, reads whole; the camera's push keeps that frame moving.
- A counter shows whole frames' values only: every instant of a blurred frame shows the same number.

**Three whole-frame hits only:**
- the send (frame 150, the downbeat of bar 3);
- the Go live tap (750, bar 13);
- the icon landing on the end card (1050, bar 18).

**Never:** particles, glow, glitch, generic HUD (no rings running out across the frame: the tap is the button's press and the punch, and the change's ripple is the glass brightening as it passes), bounce or decorative transitions.

## Layout

**Canvas and grid:**
- 1920×1080. Title-safe is the central 90 % (x 96–1824, y 54–1026).
- A 48 px grid at 3 % ink is the lab floor; it is what the glass refracts.

**Positions:**
- Statements sit at y 60, the hook at y 380.
- The prompt bar is 1264 px wide at y 548, radius 48.
- The built system is in four rows:

  | Row | y |
  |---|---|
  | agents | 380 |
  | tools | 548 |
  | knowledge | 680 |
  | infrastructure | 850 |

**Camera:**
- From the proof onwards the system moves left at 70 % scale, to make room for the tests, Go live and the chat on the right.

**End card:**
- The Live pill's maroon, become the field: flat brand maroon, with no light, spotlight or vignette on it (only the grain).
- The icon tile (164 px, radius 37) flies in and brakes in the centre on the hit, then slides left while "Diablo" (168 px) rises beside it letter by letter: a horizontal lockup centred on the frame.
- "Introducing" (40 px) sits above it and the tagline (44 px) below; then the card holds for over 3 s while it drifts 3 % closer.

## Truth labels

**What the tags mark:**
- A small "Preview" tag sits in the bottom-right corner on every frame that shows the product, from the first until the Live pill's label has faded into the maroon (1041): the product interface is shown as a preview. The tags leave from 1035, leave a faint trace at 1043 and are gone at 1044, before the maroon reaches their corner.
- A "Demo" tag joins it from the plan onwards, because the counts (agents, tools, 40/40 tests) are demo values.
- All companies, people and conversations are fictional (a clinic, a patient booking a visit on Friday).
- Integrations are text labels with glyphs drawn in code. There are no third-party logos, and no glyph traces one: WhatsApp is a plain phone outline.

**Removing a tag:**
- Do it once it is confirmed what is live and which numbers are real.
- The strings are `TEXT.preview` and `TEXT.demo` in `config.ts`; the `Tags` component in `Right.tsx` shows them.

## Logo

**The mark:**
- Traced from the client's app icon with potrace, to `MARK_PATH` in `remotion/src/diablo/Mark.tsx`.
- 99.6 % overlap with the source.
- The source JPEG is not in the repository; the traced path is.

**How it is shown:**
- As the icon tile: a maroon rounded square (radius 22.5 % of the side) with the cream mark bleeding off the top and bottom.
- Never inside a circle: a circle clips the horn.

**Swapping in the master artwork:**
- Replace `MARK_PATH` with the path from the master SVG.

## Sound

**The score:**
- Written in code: 120 BPM house in F major, one chord a bar (Fmaj9, Dm9, Bbmaj9, C9sus4), with a Gm9 – C9sus4 – Fmaj9 cadence into the end card.
- Every voice is synthesized:
  - drums: kick, clap, open and closed hats, shaker, rim, snare rolls and cymbals;
  - an offbeat bass, a pad that pumps with the kick and a felt/glass key arpeggio;
  - FM bells on the moments that matter.
- The end motif rises C, F, A: the icon lands, it moves aside for the name, the tagline.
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

**Master:**
- −14 LUFS integrated, true peak −1.3 dBTP, loudness range 4.0 LU, AAC 320 kbps 48 kHz.
- The reverb rings nothing below 150 Hz.
- The music dips 3 dB under the Go live hit and is back within half a second, as a sidechain would do, and the clap goes through a gentle saturator; the master limiter then pulls at most 1.9 dB, at the Go live tap.
- The no-music version keeps the effects at their level in the full mix (−20.3 LUFS), so new music can be laid under them.
