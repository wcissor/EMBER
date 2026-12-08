# Introducing Diablo

The 40.5 s film that opens Diablo's pitch deck: one sentence is typed, and an AI system builds itself on screen, on the beat, while the camera follows the build; then the page clears, the camera dives into the Live pill and its maroon becomes the end card. It is 1920×1080 at 30 fps with motion blur, English and text-led, with music and interface sound.

This is v3. It keeps v2's story, timeline, score and liquid glass, and takes its design language from Diablo's own explainer film: the cream page with its curve and bull, the textured half-square tiles, Newsreader and Geist Mono, the cards with a pink hard shadow, the mono labels and the end-card lockup. The explainer's script, data and frames are not used (`reference/style.md` says what was measured and how).

| Folder | What is in it |
|---|---|
| `remotion/` | The film in Remotion and TypeScript. Every frame is drawn in code (`src/diablo`): the text, timeline and cues are in `config.ts`, the colours and type in `theme.ts`, the positions in `layout.ts`, the easing in `motion.ts`, the cameras in `camera.ts` and the page (curve, tiles, bull, section label, truth tag) in `Page.tsx`. |
| `scripts/audio/make_audio.py` | The score and the interface sound, synthesized in code from the same cues as the picture, mixed to −14 LUFS. |
| `scripts/assemble.sh` | Joins the shots, adds the sound and makes the deliverables in `out/` (not in git). |
| `scripts/qa.py` | Measures the finished files and writes `qa/measurements.md`. |
| `qa/report.md` | The QA report: what was measured, and what still needs eyes and ears. |
| `reference/style.md` | The design system (colour, type, the page, cards, glass, grain, motion, layout, end card, truth labels, logo, sound). `tokens.json` holds the same values, written from the code by `remotion/scripts/tokens.mjs`. |
| `licenses/` | What the film is made of and under what terms (fonts under the OFL; everything else made in code). |

## Rebuild

You need Node 18+, Python 3 with NumPy, SciPy, Pillow and OpenCV (`opencv-python`), and FFmpeg with libx264 and the `zscale` filter (the shots are encoded by the system ffmpeg, not Remotion's own). Run these from this folder:

```bash
(cd remotion && npm install)
(cd remotion && node scripts/render.mjs)                              # the eight shots, the loop and the poster (about 12 min on 4 cores)
(cd remotion && node scripts/cues.mjs && node scripts/qa-timing.mjs)  # cue frames for the sound, timing for the QA
python3 scripts/audio/make_audio.py                                   # mix.wav and nomusic.wav (about a minute; not while a render runs)
bash scripts/assemble.sh                                              # out/*.mp4
python3 scripts/qa.py                                                 # qa/measurements.md and the QA images
```

To change one shot, run `node scripts/render.mjs s4` (for example), then `bash scripts/assemble.sh`. Re-run the sound only if the timeline changed. `--nomb` renders without motion blur (about five times faster, for checks); `--resume` carries on an interrupted render from the frames it left in `build/frames`.

**Motion blur.** Each frame averages as many instants as its speed needs (1 when nothing moves, up to 64 in the dive), so that fast moves smear instead of stepping. The schedule is `remotion/src/diablo/shutter.ts`; `render.mjs` renders the instants and `remotion/scripts/mix-frames.py` averages them. If you change any motion, measure it again before the final render:

```bash
(cd remotion && node scripts/render.mjs shots --nomb && node scripts/screen-speed.mjs)  # a quick render to measure; the cameras, text, slides and flips from the code
python3 scripts/motion_blur.py                                                  # optical flow plus code speeds → shutter.ts
```

Chrome's memory grows with every frame it renders, so `render.mjs` renders in chunks, each in a fresh browser, and starts a new browser early whenever free memory falls under 5 GB (`MIN_FREE_GB`). Rendering and the sound script each need several GB: run them one after the other.

## Deliverables (`out/`)

| File | What it is |
|---|---|
| `diablo-intro-1080p.mp4` | The master: H.264 High, AAC 320 kbps 48 kHz, −14 LUFS |
| `diablo-intro-deck.mp4` | For slides: about 12 Mbps, under 80 MB |
| `diablo-intro-nomusic.mp4` | The interface sound only, at its level in the full mix |
| `diablo-intro-preview.mp4` | A light copy (5 Mbps) for sharing in chat |
| `diablo-system-loop.mp4` | 8 s of the built system that loops without a jump, silent |
| `poster.png` | 1920×1080 still |

The truth tag "Preview · Demo data" under the system marks the product interface as a preview and the counts as demo values. Its strings are `TEXT.preview` and `TEXT.demo` in `config.ts`, shown by `Header` in `Page.tsx`: remove them once it is confirmed what is live and which numbers are real.
