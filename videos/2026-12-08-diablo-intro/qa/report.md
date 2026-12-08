# QA report: Introducing Diablo

Checked on 2026-12-08 against the brief and the QA gate:
- Every number below is measured from the finished files by `scripts/qa.py`. The full tables are in `measurements.md`: every cue's level, every file's specs and every contrast pair.
- The images are `contact.png`, `pause-test.png`, `first.png` and `last.png`. They are not in git; regenerate them with `python3 scripts/qa.py`.

**Verdict.** Every measured check passes. What is left needs your eyes and ears (the two lists at the end):
- I cannot hear, so the sound is measured, not listened to.
- I looked at stills and contact sheets, not at the film playing.

## Measured

| Check | Result | Target | |
|---|---|---|---|
| Picture | 1920×1080, 1305 frames, 43.5 s; constant 30 fps (every frame step 33.33 ms) | 1920×1080, 43.5 s, 30 fps | pass |
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709 | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, 320 kbps setting | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all five videos | faststart | pass |
| Deck file | 12.0 Mbps, 67 MB | about 12 Mbps, under 80 MB | pass |
| Loudness, after decoding the AAC | −14.0 LUFS integrated, −1.3 dBTP true peak, loudness range 4.3 LU (master and deck alike) | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −20.2 LUFS, −4.0 dBTP: the effects at their level in the full mix, so music can be laid under them | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0 samples offset, correlation 0.9999. Every cue is generated from the film's own frame numbers (`build/cues.json`). | in sync | pass |
| Flashes (WCAG 2.3.1) | At most 1 in any second. No saturated red anywhere (the maroon's red share is 0.75). | at most 3 a second | pass |
| Text contrast | All 11 pairs pass. Lowest: code punctuation and line numbers at 4.7:1. Labels and tags 7.1–8.1:1, interface text 15.7–19.3:1, statements 16:1, end card 8.0–11.6:1. | at least 4.5:1 | pass |
| Statement holds | Every statement is legible (opacity ≥ 0.5) for at least the read-twice time of 0.3 s a word + 0.5 s. The shortest, "Change it the same way.", is legible for 2.0 s. | at least 0.8 s (brief) | pass |
| End card | Settled until the last frame: "Introducing" 4.2 s, the name 3.7 s, the tagline 3.6 s. The mark is on screen for 5.2 s. | at least 2 s | pass |
| Whole-frame hits | 3: the send (frame 198, a 1.2 % scale pump), the Go-live tap (882, 1.4 %), the logo forming (1148). Checked in `state.ts`. | at most 3 | pass |
| Copy | 138 strings in `config.ts`: none of the banned words, no exclamation marks | the brief's word list | pass |
| Loop | Last frame to first changes by 1.62 grey levels on average; an ordinary frame step inside the loop is 1.62 (median), and the largest is 2.13. | no jump | pass |
| Limiting | The master limiter cuts at most 0.6 dB, except at Go live: 2.5 dB for a fraction of a second, where the hit, the bells and the bass peak together. The logo moment is not limited at all. | clean master | pass, listen at Go live |

## Looked at (by me, on stills)

**Contact sheet**, one frame a second:
- The story reads with the sound off: "One sentence."; the typed request; the plan; agents, tools, knowledge and infrastructure landing; the code flips; 0/40 to 40/40; Go live; the chat; the change; the end card.

**Pause test**, 10 frames picked at random with a fixed seed:
- Every frame is composed, has one focal point, and its text can be read at full size.
- Frame 888 has no statement on purpose: the Go-live button is the only thing to look at.

**Truth labels:**
- "Preview" is on every product frame from the first second.
- "Demo" joins it from the plan onwards.
- Both leave as the logo gathers.
- The clinic, its conversation and the counts are fictional.

**End card:** the traced mark in its maroon tile (never a circle), "Introducing", Diablo, and the tagline.

## Fixed during QA

- **Code punctuation and line numbers.** They were 3.7:1. The muted grey went from `#8A8480` to `#78726E` (4.7:1); it is still clearly lighter than the code.
- **"Change it the same way."** It was legible for 1.93 s. It now enters 2 frames earlier, as the line before it finishes leaving: 2.0 s.
- **The mix:**
  - The reverb no longer rings below 150 Hz.
  - The end card's low F fades in under the logo boom instead of doubling it.
  - The three low hits are tuned to the chord under them; before, they sat between notes.
  - Master limiting on the logo went from 3.6 dB to none, and on Go live to 2.5 dB.
- **Tags on the masters:**
  - Level 4.1: their grain-heavy 32 Mbps is over level 4.0's 25 Mbps limit.
  - BT.709 primaries and transfer: the render tagged only the matrix, and players could have shifted the colours.
  - Both changes were made without re-encoding.

## Known, and left as is

- **Interface text after the camera move is small.** From shot 5 the system is shown at 70 % scale: agent names become 22 px and labels 18 px, below the 28 px guideline for phones.
  - The film is a 16:9 deck opener.
  - The 80 px statements carry the story.
  - Every label is first seen at full size while the system is built.
- **Code on screen is illustrative.** It is written in the spirit of what Diablo produces, not copied from a real project, and it sits under the Preview tag.
- **The no-music version is not normalized to −14 LUFS,** on purpose (see above).
- **The AAC encoder averages 292 kbps for the 320 kbps setting.** It spends fewer bits where the sound is simple.

## Needs your eyes

1. **Phone check.** Watch the master once full screen on a laptop and once on a phone. Is the interface text readable enough for you once the camera moves left (25–37 s)?
2. **The glass.** It should read as glass, frosted, with grid lines bending at the edges, not as grey boxes. Check on your own screens and on the projector if you have one.
3. **The logo.** Compare the traced mark with your master artwork. If you have the SVG, send it and the trace will be swapped for it (`MARK_PATH` in `Mark.tsx`).
4. **The tags.** Say which features are live and which numbers are real; the Preview and Demo tags come off wherever they no longer apply.
5. **The deck file in your slides.** Play `diablo-intro-deck.mp4` inside Keynote, PowerPoint or Google Slides: it should play smoothly and the maroon should match your brand.

## Needs your ears

1. **Typing:** quick typing, not a buzz. The film types 30 characters a second, so every other key is softer.
2. **The three hits** (the send, Go live, the logo): one family, weighty, not boomy on laptop speakers.
3. **Go live:** a slight dip in the music under the hit (the 2.5 dB of limiting). If you can hear it pump, it can be made smaller.
4. **The music:** F major at 100 BPM. The pad is alone with the typing, the build adds layers, Live is the fullest, the change is thinner, and the end card blooms with the bells C, F, A.
5. **Balance:** the interface sound against the music, on headphones and on laptop speakers.
