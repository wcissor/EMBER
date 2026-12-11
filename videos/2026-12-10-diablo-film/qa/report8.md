# QA report: Diablo v8, the day inside the apps (English and Azerbaijani)

Checked on 2026-12-11.
- **Numbers.** Every number here is measured from the finished files by `scripts/qa8.py`, or from the mix by
  `scripts/audio/make_audio8.py`. The full tables are in `measurements8-en.md` and `measurements8-az.md`.
- **Images.** `contact8-<lang>.png`, `pause8-<lang>.png`, `first8-<lang>.png` and `last8-<lang>.png` are not in git.
  Regenerate them with `python3 scripts/qa8.py <lang>`.

**Verdict.** Every measured check passes in both languages but one, which is an open choice: white on Wolt's own blue
button measures 3.04:1. What is left needs your eyes and ears (the list at the end):
- I cannot hear, so the sound is measured, not listened to.
- I looked at stills, contact sheets and frame-by-frame crops of the finished files, not at the film playing.
- A native speaker should read the Azerbaijani before it is published.
- The owner should confirm the end card's claims, what the film shows Diablo doing, and the three open choices.

## Measured

The two languages share the picture timing and the sound design; where they differ, the Azerbaijani value is in
brackets.

| Check | Result | Target | |
|---|---|---|---|
| Picture | 1080×1080, 1240 frames, 41.3 s; constant 30 fps (every frame step 33.33 ms) | 1080×1080, 30 fps | pass |
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709. The master averages 10.7 (10.6) Mbps and peaks at 14.0 Mbps in any one second; the preview averages 5.0 Mbps. | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, about 320 kbps in the master | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all six videos | faststart | pass |
| Loudness, after decoding the AAC | Master −14.0 (−14.1) LUFS, −1.7 dBTP, loudness range 5.6 (5.5) LU. Preview −14.1 LUFS, −1.1 (−1.4) dBTP. The mix's ceiling is −1.8 dBTP. | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −21.7 LUFS, −4.0 dBTP. The interface sound sits at its level in the full mix, so music can be laid under it. | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0.0 ms offset, correlation 0.9999 (preview 0.9995 (0.9994)). Every cue comes from the film's own frame numbers (`build/cues8.<lang>.json`). | in sync | pass |
| Whole-frame changes | 1: the bull (1090), cut in from the maroon button growing to the centre (1078–1087). It comes after a tenth of a second of silence; the low end starts 10.4 ms after its frame. In the gap before it, the master is at −68.2 (−67.2) dBFS RMS. | at most 3 | pass |
| Flashes (WCAG 2.3.1) | At most 3 in any second (7 changes of luminance, where the replies through the night switch conversations, 313–339). The stricter count gives 6, where Diablo's dark name tag crosses the white courier form (661–686): a small thing moving, not a flash. Saturated red covers at most 1.7 % of any frame (the bank's red button). | at most 3 a second | pass |
| Text contrast | 56 of 57 pairs pass. The film's own type: lowest "A step still to come" at 5.01:1 (5.03:1) and "What's next?" at 5.02:1; "Introducing" 6.99:1 (7.04:1); the address in the browser's field 13.36:1 (13.27:1). The apps' colours: lowest white on Instagram's unread count 4.69:1, then the bank's red and white 4.9:1. White on Wolt's blue button, 3.04:1, is the app's own colour, kept as an open choice. | at least 4.5:1 | 1 open choice |
| Text size | Nothing meant to be read is under 24 px: the apps' second lines, times and the address 24 px, the cursor's name tag and the end card's plans line 24 px mono, "Introducing" 28 px mono, the steps 30 px, the bar 32 px, the tagline 42 px. The recap of the day's windows in H is small on purpose (scaled 0.31–0.62) for 2 s (1004–1064). | at least 24 px | pass |
| Copy | 199 strings in each language: none of the brief's banned words, no exclamation marks. The banned words appear nowhere in the film's source either. No charts or graphs; no app logos. | the brief's word list | pass |
| Limiting | Master limiter at most 2.7 dB, on the last tenth of a second of the build into the bull (1083–1088); it lets go in the silence before the hit, so the bull lands at full level. Then 2.3 dB where the second step is done and the courier app opens (645–665), and 2.2 dB in Azerbaijani under the answer to the customer (614–643). The interface-sound limiter at most 2.6 (1.8) dB, on a key of the first ask (86–87 (60–61)). | clean master | pass, listen at 21.5 s and 36 s |
| Motion blur | 10,741 instants for 1240 frames, at most 2 px apart along the fastest motion on screen, up to 64 in a frame. The fastest moves by optical flow: the button growing into the bull (1083–1084, 174 px a frame), the apps opening and closing out of their steps (577–578, 649–651), the replies through the night (330–331) and in the evening (868–869). | smooth smears, no stepped copies | pass |
| Grain | 1.2 (1.28) grey levels on the field, 1.29 (1.3) on the apps' white, 1.35 (1.34) on the end card | fine and even | pass |

## Fixed before the review

- **A step still to come was too faint on the glass card** (4.44:1 in the English preview). Its grey is now at 85 %:
  5.01:1.
- **The sound differed between the languages for no reason.** The keys drew from the same random stream as every other
  sound, so the Azerbaijani text, with a different number of letters, changed the noise in every sound after it. The
  press into the bull was limited 1.5 dB harder in Azerbaijani. The keys now have a stream of their own, and the two
  languages differ only in their typing.
- **The bull landed held down.** The master limiter's work on the build carried into the boom: 1.2 dB in English,
  1.8 dB in Azerbaijani. It now lets go in the tenth of a second of silence before the hit. The whoosh as the button
  grows to the centre is 3 dB lower; it was pressing the effects limiter at the top of the build. The master limiter
  now works at most 2.7 dB in both languages (it was 3.45 and 4.54), and the Azerbaijani preview's decoded peak went
  from +0.2 dBTP to −1.4 dBTP.

## Looked at (by me, on stills and on the finished files)

- **Stills before the render:** the opening and its hand-off to the typing, frame by frame (2–101, English; 30, 72 and
  90 in Azerbaijani), and the browser windows on Instagram (260) and WhatsApp (920).
- **The rendered scenes, with the motion blur:** the opening and the first ask (0–151, every 4th frame, both
  languages), the Instagram window (152–288), WhatsApp (850–990), and the recap, the bull and the end card (990–1240,
  every 5th frame). Frame by frame where the flash check counts the most changes (310–341 and 658–689).
- **The pause test** (ten fixed frames): each is a designed, readable moment or a move in progress. The ask rising
  into its bubble (158) is a smear when paused, as a fast move should be.

## Needs your eyes and ears

1. **Listen** to the English master once with headphones, especially: the opening's two bells and the name lifting
   away (0–2 s), the work dropping in as the bank opens (16 s), the second step and the courier app (21.5 s, where the
   master limiter works hardest after the build), Mom's answer (32 s), and the build, the silence and the bull
   (35.5–36.5 s).
2. **Watch it play** at full size once. I checked frames, not playback.
3. **A native speaker** should read the Azerbaijani before it is published: the opening ("Təqdim edirik"), the asks,
   the apps' strings, Mom's chat ("İçdim, balam.") and the end card ("Sənin AI sağ əlin.", "Diablo ilə başla").
4. **The owner** should confirm:
   - the end card's claims ("Personal and business plans"; "Fərdi və biznes planları · Azərbaycan dilində");
   - what the film shows Diablo doing: answering the shop's customers on Instagram, refunding through Birbank after a
     tap, messaging the customer, booking a Wolt courier, and texting Mom on WhatsApp;
   - naming the four apps and drawing their interfaces (without their logos), and the made-up people and amounts;
   - the three open choices: Wolt's own blue on its Send button (3.04:1) or a darker blue; $ or ₼ in the English
     amounts; the shop's bubbles on Instagram in the app's blue-violet or in maroon.
