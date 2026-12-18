# «Add a zero» (English)

A 31-second vertical reel for VolunTrack (1080×1920, 30 fps), drawn in code with Remotion. There's no footage, no
stock and no AI-generated image or video. One screen is real: voluntrack.site/verify, captured on a phone viewport.

**Idea.** «Anyone can write “volunteer” on a CV. And add a zero.» A CV shows 30 hours; a zero is typed after it and
the camera dives through that zero into VolunTrack's planet. There the hours aren't typed: you pick a role, apply and
show up, the organisation confirms you came, and the confirmed hours fly into your certificate. The certificate has
its own ID, and any school can check it on voluntrack.site for free. Then the dare closes the hook's loop: «So go on.
Add a zero now.» The zero turns red against the checked record (16 h) and falls off the CV, out of the bottom of the
frame and into the top of the end card, where it closes the ring of VolunTrack's logo. «VolunTrack. Hours that check
out.», a QR code and the address.

**Why it's ours.** The zero is a real glyph of the site's own font and does the work three times: the lie, the
window into the product, and the missing piece of the logo. The colours, type and planet are the site's own.

## Beats

| frames | shot | voice | on screen |
|---|---|---|---|
| 0–134 | cv | L1, L2 | the CV, «30» typed, then the added zero; the camera dives through its counter |
| 135–243 | planet | L3 | the planet, a «You» pin |
| 244–334 | steps | L4 | «1 Pick a role · 2 Apply · 3 Show up», three role pins, dashed paths |
| 335–482 | confirm | L5 | the paths turn solid as each organisation confirms; the hours fly into a mini certificate (0 → 16 h) |
| 483–574 | cert | L6 | the light sheet rises, the certificate grows, its ID gets a marker on «ID» |
| 575–704 | verify | L7 | the real verify page: the ID is typed, Check is pressed, the «Example record» card; a marker on «checking is free» |
| 705–791 | dare | L8 | the CV again, now citing the ID and «Checked: 16 h»; a zero is added, turns red, falls off |
| 792–935 | end | L9 | the zero falls into the logo's dashed ring and closes it; wordmark, line, QR code, address (2.6 s hold) |

## Files

| path | what |
|---|---|
| `out/voluntrack-add-a-zero-en.mp4` | the master with voice, score and sound, −14 LUFS (not in git: it shows the site capture; rebuilt below) |
| `out/voluntrack-add-a-zero-en-nomusic.mp4` | voice and sound without the score, for adding a sound in the app (not in git) |
| `out/captions-en.srt` | captions, one per sentence, from the film's own word timing |
| `out/posting-en.md` | caption, hashtags, pinned comment, alt text, AI label, cover |
| `out/sources.md` | every claim with the site's words, and what is illustration |
| `out/licenses/` | fonts, voice models, software |
| `qa/report.md` | the QA summary: what was measured, what was looked at, what needs ears and eyes |
| `qa/report-measured.md`, `qa/speech.md` | written by the QA scripts (specs, loudness, flashes, colour, QR; words and start times) |
| `review.md` | the independent review's findings and what changed |
| `remotion/src/Film.tsx` | the film: one composition that cuts between the scenes in `remotion/src/scenes/` |
| `remotion/src/config.ts` | the design system: safe zone, the site's colour tokens, type, every on-screen string, the example data |
| `remotion/src/cues.ts` | every animation and sound cue's frame, from the voice's word times |
| `remotion/src/timeline.json` | the timing the film and the sound both read (written by `scripts/build_timeline.py`) |
| `remotion/src/glyphs.ts` | Plus Jakarta Sans's digit outlines (written by `scripts/glyphs.py`) |
| `remotion/src/logoData.ts`, `qrData.ts` | VolunTrack's traced emblem (from the series) and the QR code (`remotion/scripts/make_qr.mjs`) |
| `scripts/` | voice, timeline, capture, sound, render, assemble, captions and QA tools (below) |

## Rebuild

From this folder, in order. Each step writes into `build/` (not in git) unless noted. The Remotion packages are the
same versions as the Saturday reel's (`../2026-12-14-saturday-secret/remotion/package-lock.json`); here
`remotion/node_modules` is a link to that project's.

1. **Voice** (CPU, local, free). Needs the Kokoro ONNX model folder, the Chatterbox Turbo ONNX model folder,
   `kokoro-onnx`, `onnxruntime`, `tokenizers` and `faster-whisper`.

   ```bash
   python3 -I scripts/voice/kokoro_refs.py <kokoro_dir> build/voice-refs "Honestly, it took me ten minutes to find a role I liked. I signed up on a Saturday, showed up on Sunday, and that evening the hours were already on my profile. Not bad, right?" af_heart
   python3 -I scripts/voice/make_jobs.py jobs
   TTS_THREADS=4 python3 -I scripts/voice/tts.py <chatterbox_dir> build/voice-jobs.json build/voice-takes
   python3 -I scripts/voice/make_jobs.py eval
   HF_HUB_OFFLINE=1 python3 -I scripts/voice/eval_takes.py <chatterbox_dir> build/voice-eval-in.json build/voice-eval.json
   HF_HUB_OFFLINE=1 python3 -I scripts/build_timeline.py scripts/voice/picks.json
   ```

   The reference sentence only sets the voice's timbre; it is not in the film. `picks.json` holds the chosen take of
   each line (seed and file). `build_timeline.py` trims and levels each take into `build/voice/`, finds word times
   and writes `remotion/src/timeline.json`. After a change to a beat's padding in `remotion/src/beats.json` only,
   `python3 -I scripts/build_timeline.py --replace` places the same lines again.
2. **Glyphs** (only if the font changes): `python3 -I scripts/glyphs.py`.
3. **Capture** of the verify page (needs Playwright's Chromium; checks again that the example ID belongs to no one):
   `node scripts/capture_verify.js remotion/public/capture VT-00047-0019-2612-5C1D8E 80`.
4. **Cues:** `cd remotion && node scripts/cues.mjs` → `build/cues.json`.
5. **Sound:** `python3 -I scripts/make_audio.py` → `build/audio/mix.wav`, `nomusic.wav`, stems and `report.json`.
6. **Stills:** `cd remotion && node scripts/stills.mjs --comp=Film 0 120 400 490 640 760 800 900` → `qa/stills/`.
7. **Picture:** `scripts/render.sh` → `build/video/NN-<shot>.mp4`, one file per beat. Name beats to render only
   those again (`scripts/render.sh dare end`); a beat whose file is missing is always rendered.
8. **Assemble:** `scripts/assemble.sh` → the two MP4s in `out/` (one encode to BT.709 limited range, H.264 High,
   CRF 16, AAC 48 kHz 320 kb/s, faststart).
9. **Captions:** `python3 -I scripts/srt.py` → `out/captions-en.srt`.
10. **QA:** `python3 -I scripts/qa.py` → `qa/report-measured.md`, `qa/contact.jpg`, `first.jpg`, `last.jpg`;
    `HF_HUB_OFFLINE=1 python3 -I scripts/qa_speech.py` → `qa/speech.md`.

The QR code only needs making again if the link changes: `cd remotion && node scripts/make_qr.mjs`.

## Voice

One synthetic narrator, made locally: Chatterbox Turbo (MIT) speaking every line with a reference clip in Kokoro's
af_heart voice (Apache 2.0). No voice of a real person is copied. Disclose it with the platform's AI label when
posting (`out/posting-en.md`).
