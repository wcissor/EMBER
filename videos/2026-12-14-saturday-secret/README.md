# «Şənbə sirri» / The Saturday secret (English)

A 41-second vertical reel for VolunTrack (1080×1920, 30 fps), drawn in code as a toy-like 3D skit with Remotion and
three.js. There's no footage, no stock and no AI-generated image or video.

**Story.** Every Saturday the son slips out of the flat at 8 am. Mum follows him in a trench coat, sunglasses and a
newspaper. He's on the seaside in December, picking up trash. He isn't paid: job ads all want experience, so he's
getting it as a volunteer, and he found the role on VolunTrack. The film ends on mum's open question, «Anything for
mums?», and the end card: the logo, a QR code that opens voluntrack.site, and «Send this to your mum».

**Method.** The first line is a riddle; each answer closes one loop and opens the next (where does he go → the
seaside → trash? → how much do they pay → nothing → why → experience → where did you find it). Mum asks the viewer's
questions out loud. Two whole-frame hits only: the sunglasses landing and «Nothing?».

**Three hooks,** the same body after them:

| version | first line | who |
|---|---|---|
| A | «My son vanishes every Saturday.» | mum, at the kitchen table |
| B | «Mum doesn’t know where I go on Saturdays.» | the son, whispering in the doorway |
| C | «Where’s your kid on Saturday mornings?» | mum, to the camera |

## Files

| path | what |
|---|---|
| `out/saturday-secret-en-<A/B/C>.mp4` | the three versions with sound (score, voices, sea, foley), −14 LUFS. Only A is kept in git |
| `out/saturday-secret-en-<A/B/C>-nomusic.mp4` | the same without the score, for adding a sound in the app (not in git) |
| `out/captions-en-<A/B/C>.srt` | captions, one per sentence, timed to the voices |
| `out/posting-en.md` | caption, hashtags, pinned comment, alt text, AI label, test plan |
| `out/sources.md` | what is fiction, the invented organisations, where each string and claim comes from |
| `out/licenses/` | fonts, voices, tools |
| `out/qa/` | the QA report (specs, loudness, flashes, the end card's QR code), the speech checks, contact sheets, and the independent review's findings with what changed (`review.md`) |
| `remotion/` | the film: `src/Film.tsx` (one composition, the hook chosen by props), `src/shots/` (staging and cameras), `src/sets/`, `src/chars/`, `src/three/` (rig, toy materials, props), `src/ui/` (captions, phone screens, end card) |
| `remotion/src/ui/qrData.ts` | the end card's QR code for https://voluntrack.site, written by `remotion/scripts/make_qr.mjs` |
| `remotion/src/beats.json` | the script: beats, lines, on-screen words |
| `remotion/src/timeline.json` | the timing the film and the sound both read (written by `scripts/build_timeline.py`) |
| `scripts/voice/` | how the voices are made (below) |
| `scripts/make_audio.py` | the whole soundtrack in code: score, sea, wind, foley, room, mix and master |
| `scripts/qa.py`, `scripts/qa_speech.py` | the measured checks on the finished files (below) |

## Rebuild

From this folder, in order. Each step writes into `build/` (not in git) unless noted.

1. **Voices** (CPU, local, free). Needs the Chatterbox Turbo ONNX model folder, the Kokoro ONNX model folder,
   `onnxruntime`, `tokenizers`, `kokoro-onnx` and `faster-whisper`.

   ```bash
   scripts/voice/make_refs.sh <kokoro_dir>                      # build/voice-refs/
   TTS_THREADS=3 python3 -I scripts/voice/tts.py <chatterbox_dir> scripts/voice/lines.json build/voice-takes
   HF_HUB_OFFLINE=1 python3 -I scripts/build_timeline.py scripts/voice/picks.json   # build/voice/, remotion/src/timeline.json
   ```

   `lines.json` holds the chosen take of each line (reference voices, text, seed). `eval_takes.py` scores takes
   without listening (words heard, pace, pitch, closeness to the reference voice); it was used to pick them.
   After a change to a beat's padding in `beats.json` only, `python3 -I scripts/build_timeline.py --replace` places
   the same lines again, with no voices or transcription needed.
2. **Cues:** `cd remotion && node scripts/cues.mjs` → `build/cues-<A/B/C>.json` (every sound's frame, from the
   same timing functions the shots use).
3. **Sound:** `python3 scripts/make_audio.py A` (then `B`, `C`) → `build/audio/<hook>/mix.wav`, `nomusic.wav` and
   `report.json`. Don't run it while a render is running.
4. **Stills:** `cd remotion && node scripts/stills.mjs --props='{"hook":"A"}' 125 300` → `qa/stills/`.
5. **Picture:** `scripts/render.sh` → `build/video/hook<A/B/C>.mp4` and `body.mp4` (the body is rendered once:
   it's the same after every hook).
6. **Assemble:** `scripts/assemble.sh` → the six MP4s in `out/` (hook + body joined, one encode to BT.709 limited
   range, AAC 48 kHz 320 kb/s, faststart).
7. **Captions:** `python3 scripts/srt.py A B C`.
8. **QA:** `python3 -I scripts/qa.py A B C` → `out/qa/report.md`, contact sheets, first and last frames, and the
   end card's QR code read back from each file; `HF_HUB_OFFLINE=1 python3 -I scripts/qa_speech.py A [model]` (then
   `B`, `C`) → `out/qa/speech-<hook>.md`, the words heard against the script.

The QR code only needs making again if the link changes: `cd remotion && node scripts/make_qr.mjs`.

## Voices

Both voices are synthetic and made locally; no voice of a real person is copied.

- **Mum:** the series' designed mum voice, «Ana (Qonşunun qızı)», made with a voice-design tool for «Qonşunun qızı»
  (no real person). Her English lines are spoken by Chatterbox Turbo (MIT) from a short clip of her own Azerbaijani
  take. One Kokoro voice (af_jessica, Apache 2.0) steers the rhythm of every one of her lines, so her accent and
  pitch stay the same from the first line to the last.
- **The son:** a new voice: Kokoro's bm_lewis raised 1.5 semitones, used as the reference for Chatterbox Turbo.

Disclose the synthetic voices with the platform's AI label when posting (`out/posting-en.md`).
