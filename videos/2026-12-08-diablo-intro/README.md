# Introducing Diablo

The 43.5 s film that opens Diablo's pitch deck: one sentence is typed, and an AI system builds itself on screen. It is 1920×1080 at 30 fps, English and text-led, with music and interface sound.

| Folder | What is in it |
|---|---|
| `remotion/` | The film in Remotion and TypeScript. Every frame is drawn in code (`src/diablo`): the text, timeline and cues are in `config.ts`, the colours in `theme.ts`, the positions in `layout.ts` and the curves in `motion.ts`. |
| `scripts/audio/make_audio.py` | The score and the interface sound, synthesized in code from the same cues as the picture, mixed to −14 LUFS. |
| `scripts/assemble.sh` | Joins the shots, adds the sound and makes the deliverables in `out/` (not in git). |
| `scripts/qa.py` | Measures the finished files and writes `qa/measurements.md`. |
| `qa/report.md` | The QA report: what was measured, and what still needs eyes and ears. |
| `reference/style.md` | The design system (colour, type, glass, grain, motion, layout, logo, sound). `tokens.json` holds the same values. |
| `licenses/` | What the film is made of and under what terms (fonts under the OFL; everything else made in code). |

## Rebuild

You need Node 18+, Python 3 with NumPy, SciPy and Pillow, and FFmpeg with libx264. Run these from this folder:

```bash
(cd remotion && npm install)
(cd remotion && node scripts/render.mjs)                              # the eight shots, the loop and the poster (about 10 min on 4 cores)
(cd remotion && node scripts/cues.mjs && node scripts/qa-timing.mjs)  # cue frames for the sound, timing for the QA
python3 scripts/audio/make_audio.py                                   # mix.wav and nomusic.wav (about 30 s)
bash scripts/assemble.sh                                              # out/*.mp4
python3 scripts/qa.py                                                 # qa/measurements.md and the QA images
```

To change one shot, run `node scripts/render.mjs s4` (for example), then `bash scripts/assemble.sh`. Re-run the sound only if the timeline changed.

## Deliverables (`out/`)

| File | What it is |
|---|---|
| `diablo-intro-1080p.mp4` | The master: H.264 High, AAC 320 kbps 48 kHz, −14 LUFS |
| `diablo-intro-deck.mp4` | For slides: about 12 Mbps, under 80 MB |
| `diablo-intro-nomusic.mp4` | The interface sound only, at its level in the full mix |
| `diablo-intro-preview.mp4` | A light copy (5 Mbps) for sharing in chat |
| `diablo-system-loop.mp4` | 8 s of the built system that loops without a jump, silent |
| `poster.png` | 1920×1080 still |

"Preview" and "Demo" corner tags mark product interface and demo counts. Remove them in `config.ts` once it is confirmed what is live.
