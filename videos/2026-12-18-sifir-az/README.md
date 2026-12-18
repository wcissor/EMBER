# «Sıfır» (Azerbaijani)

A short vertical skit for VolunTrack's TikTok and Reels (1080×1920, 30 fps, about 24 seconds), drawn in code as a
toy-like 3D scene with Remotion and three.js. There's no footage, no stock and no AI-generated image or video.

**Status, 18 Dec 2026:** voices in (one vidIQ dialogue, `scripts/voice/dialogue.json`); picture, sound and checks redone
after an independent review (its findings and what changed: `out/qa/review.md`). An Azerbaijani speaker still needs
to listen once before posting, above all to «Bəli» (it may be heard as «Vəli») and «ID-si».

**Story.** An admissions interview. The student's CV says «300 saat» of volunteering. The officer asks for the
certificate's ID, checks it on VolunTrack's verify page («Yoxlama pulsuzdur.»): 30 hours. The student had cut a zero
out of blue paper and glued it on. «Sıfır… yəqin yolda düşüb.» The zero peels off, falls, rolls across the floor and
out of the open door. The officer, without looking up: «Tapanda zəng edərsən.» End card: the logo, «Saatlar
yoxlanılır.», a QR code that opens voluntrack.site, and «Sıfır artıran dostunu işarələ».

**Hook.** The first frame is already the joke's setup: the CV held up with «300 saat», the title «POV: CV-nə bir
sıfır artırmısan» and the officer's first words «Üç yüz saat könüllülük?» within the first second. The viewer knows
the secret before the officer does, so every line after it is a countdown to getting caught.

**What's true in it.** VolunTrack's verify page is real: the film shows screen captures of voluntrack.site's
Azerbaijani «Sertifikatı yoxla» page, typed into and pressed. The result the officer sees («30 saat») is drawn for the
skit and labelled «NÜMUNƏ» (example): no real certificate, person or record is shown (`out/sources.md`).

## Files

| path | what |
|---|---|
| `out/sifir-az.mp4` | the film with sound (voices, office, foley, score), −14 LUFS (not in git: it shows captures of the live site) |
| `out/sifir-az-nomusic.mp4` | the same without the score, for adding a sound in the app (not in git) |
| `out/sifir-az-light.mp4` | a 2.5 Mbit/s copy for sending in a chat (not in git) |
| `out/captions-az.srt` | captions, one per sentence, timed to the voices |
| `out/posting-az.md` | caption, hashtags, pinned comment, alt text, AI label, test plan |
| `out/sources.md` | what is fiction, what is captured from the live site, where each string and claim comes from |
| `out/licenses/` | fonts, voices, tools |
| `out/qa/` | the QA report (specs, loudness, flashes, flicker and ghosts, the end card's QR code), the speech check, the contact sheet, and the independent review's findings with what changed (`review.md`) |
| `remotion/` | the film: `src/Film.tsx` (the composition), `src/shots/Interview.tsx` (staging and cameras for every beat), `src/shots/times.ts` (when each action happens), `src/sets/Office.tsx` (the room, the CV and the zero), `src/chars/Person.tsx`, `src/three/` (rig, toy materials, props), `src/ui/` (captions, POV title, verify page, end card) |
| `remotion/src/cues.ts` | every sound's frame, read from the same timing functions the shots use |
| `remotion/src/ui/qrData.ts` | the end card's QR code for https://voluntrack.site, written by `remotion/scripts/make_qr.mjs` |
| `remotion/src/beats.json` | the script: beats, lines, what the captions show and what is spoken |
| `remotion/src/timeline.json` | the timing the film and the sound both read (written by `scripts/build_timeline.py`) |
| `scripts/capture_verify.js` | captures the verify page frame by frame (the captures stay out of git) |
| `scripts/split_dialogue.py`, `scripts/build_timeline.py` | cut the dialogue recording into lines, then time every line, its words and its mouth movement |
| `scripts/make_audio.py` | the whole soundtrack in code: office, clock, foley, score, mix and master |
| `scripts/qa.py`, `scripts/qa_speech.py` | the measured checks on the finished files (below) |

## Rebuild

From this folder, in order. Each step writes into `build/` (not in git) unless noted.

1. **Verify page captures** (once, needs network access to voluntrack.site and Playwright):
   `node scripts/capture_verify.js remotion/public/capture VT-00047-0019-2612-5C1D8E 0` → `remotion/public/capture/`
   (it also checks that the example ID belongs to no one: the site must answer «Belə sertifikat tapılmadı»).
2. **Voices:** one dialogue file made with vidIQ's voiceover tool from `scripts/voice/dialogue.json` (paid, 3
   credits), saved as `build/voice-takes/dialogue.mp3`, then cut into lines and timed:

   ```bash
   HF_HUB_OFFLINE=1 python3 -I scripts/split_dialogue.py build/voice-takes/dialogue.mp3   # build/voice-picks.json
   HF_HUB_OFFLINE=1 python3 -I scripts/build_timeline.py build/voice-picks.json          # build/voice/, timeline.json
   ```

   Speech recognition's word times land late after a pause or a laugh, so `build_timeline.py` moves each word's start
   back to where the voice rises out of the pause before it (at most 18 frames). A line's `breaks` in `beats.json`
   force a caption break before those words. Without voices, `python3 -I scripts/build_timeline.py --fake` times every
   line from its words so the picture and sound can be drafted.
3. **Cues:** `cd remotion && node scripts/cues.mjs A` → `build/cues-A.json`.
4. **Sound:** `python3 -I scripts/make_audio.py` → `build/audio/A/mix.wav`, `nomusic.wav` and `report.json`. A line
   with no take yet is left out with a warning, and the master then sits where the voices will need it.
5. **Stills:** `cd remotion && node scripts/stills.mjs --comp=Film 30 90 140 195 240 262 330 375 410 456 500 550 600 700` →
   `qa/stills/`.
6. **Picture:** `scripts/render.sh` → one file per beat in `build/video/`, named by its frames; a beat whose frames
   didn't move is kept. `scripts/render.sh check fall` renders those beats again.
7. **Assemble:** `scripts/assemble.sh` → `out/sifir-az.mp4`, `-nomusic.mp4` and `-light.mp4` (one encode to BT.709
   limited range, AAC 48 kHz 320 kb/s, faststart).
8. **Captions:** `python3 -I scripts/srt.py`.
9. **QA:** `python3 -I scripts/qa.py` → `out/qa/report.md`, the contact sheet, first and last frames, and the end
   card's QR code read back from the file; `HF_HUB_OFFLINE=1 python3 -I scripts/qa_speech.py [model]` →
   `out/qa/speech.md`, the words heard against the script and every caption chunk's first frame against the voice's
   onset measured in the file (more than 2 frames apart fails, and the script exits with 1).

The QR code only needs making again if the link changes: `cd remotion && node scripts/make_qr.mjs`.

## Voices

Three synthetic library voices, used as they are (no cloning), each saying only its own character's lines:
the officer, the student, and the narrator's one line on the end card. Disclose the synthetic voices with the
platform's AI label when posting (`out/posting-az.md`). An Azerbaijani speaker should listen before posting.
