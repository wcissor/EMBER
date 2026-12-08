# Introducing Diablo: style

The design system of the 43.5 s film, written down so the next piece (a deck, a site, a cut-down) can match it.

**Sources:**
- Every value lives in code: `remotion/src/diablo/theme.ts`, `layout.ts`, `motion.ts` and `config.ts`.
- `reference/tokens.json` is a copy of those values.
- The sound lives in `scripts/audio/make_audio.py`.

**How the look was set:**
- Nothing was measured from a reference film. The brief waived that step.
- The film follows the design language the brief asked for: light warm field, liquid glass, calm camera, pieces landing in slots.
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
- the connection lines being drawn;
- Go live and the Live pill;
- the key number (40/40);
- the end-card field.

Nothing else is coloured. Text on maroon is cream.

## Type

- **Inter Display, Light 300**:
  - statements at 80 px;
  - the hook at 96 px;
  - tracking −2 %, sentence case, one line, at most 7 words.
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
3. **One light from the top left.** A 1.25 px rim, bright on the lit edges and faint on the far ones. There is also a soft sheen and a faint inner shadow.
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
- Measured high-pass standard deviation: 2.3 levels on the light field, 2.1 on the maroon pill and 1.8 on the end card.
- It ties the glass and the paper together and keeps the soft gradients from banding.

## Motion

| Move | Curve | Frames at 30 fps |
|---|---|---|
| Entrance | `cubic-bezier(0.22, 1, 0.36, 1)` | 16 (text 18, 2.4 frames between words) |
| Camera | `cubic-bezier(0.65, 0, 0.35, 1)` | 30 |
| Exit | `cubic-bezier(0.4, 0, 1, 1)` | 8 |
| Line drawn to its slot | Entrance curve | 16, starting 8 before the piece lands |
| Springs | Critically damped, no overshoot | |

**Timing:**
- Everything is timed from the frame number at 100 BPM (one beat is 18 frames, one bar 72).
- Landings fall on beats.

**Pieces and statements:**
- Pieces land in real slots with drawn lines; nothing floats.
- At most three things move at once. The one exception is the build cascade, which accelerates and then rests.
- Statements hold at least 0.8 s; the end card holds over 2 s.

**Three whole-frame hits only:**
- the send (frame 198);
- the Go-live tap (882);
- the logo forming (1148).

**Never:** particles, glow, glitch, generic HUD, bounce or decorative transitions.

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
- A maroon field.
- The icon tile is 200 px with radius 45.
- "Diablo" is set at 168 px.
- "Introducing" sits above it and the tagline below.

## Truth labels

**What the tags mark:**
- A small "Preview" tag sits in the top-right corner from the first second until the logo gathers: the product interface is shown as a preview.
- A "Demo" tag joins it from the plan onwards, because the counts (agents, tools, 40/40 tests) are demo values.
- All companies, people and conversations are fictional (a clinic, a patient booking a visit on Friday).
- Integrations are text labels with glyphs drawn in code. There are no third-party logos.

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
- Written in code: 100 BPM, F major, one chord a bar (F, Dm, Bb, C).
- Every voice is synthesized: a soft detuned pad, a felt/glass key arpeggio from the send, a round bass, a soft kick and a shaker through the build and Live, and FM bells on the moments that matter.
- The end motif rises C, F, A as the logo forms, the mark lands and the name lands.
- No samples, loops or outside recordings.

**Arc:**
- The pad is alone with the typing.
- The arpeggio enters after the send, the bass as the plan unfolds into the system, the kick as knowledge and infrastructure land.
- Everything plays through Live.
- It thins for the change, drops away for the gather, and blooms into Fmaj9 on the logo.

**Interface sound:**
- Dry, quiet, one designed sound per reveal: keys, glass tocks, paper, slabs and short air.
- Repeats alternate variants and step down in level.
- Each cue is placed by measurement, a set number of LU over or under the music at that moment (the table is in `qa/report.md`).
- The three hits are low whoomps and a boom, tuned to the chord under them (F1, and Bb1 for the second send).

**Master:**
- −14 LUFS integrated, true peak −1.3 dBTP, loudness range 4.3 LU, AAC 320 kbps 48 kHz.
- The reverb rings nothing below 150 Hz.
- The no-music version keeps the effects at their level in the full mix (−20.2 LUFS), so new music can be laid under them.
