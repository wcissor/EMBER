# «Add a zero» — QA

Checked on 18 Dec 2026 against the no-slop gate. «Measured» means a script read it from the finished files;
«looked at» means stills or frames were judged by eye; «needs a person» lists what only ears or a phone can settle.
Details: `report-measured.md` (specs, loudness, flashes, colour, QR code) and `speech.md` (words and timing), both
written by the scripts in `../scripts/`.

## Measured

| check | result |
|---|---|
| specs, both files | H.264 High, 1080×1920, constant 30 fps (936 frames), yuv420p, BT.709 limited range; AAC LC 48 kHz stereo; faststart; picture and sound both 31.200 s. Pass |
| loudness, master | −14.0 LUFS integrated, LRA 2.6 LU, true peak −1.8 dBTP (target −14 ± 0.5, ≤ −1 dBTP). Pass |
| loudness, no-music file | −13.9 LUFS, −1.8 dBTP, the master's gains without the score. Pass |
| voice against music | voice stem −13.9 LUFS, score −24.7 LUFS over the whole film; while the narrator speaks the score sits about 14 dB under the voice (target 12–15 dB); it drops to near-silence (a low pad and a clock tick) for the dare, before the payoff |
| limiters | master limiter at most 1.4 dB of gain reduction, effects bus at most 2.3 dB: nothing is squashed |
| flashes (WCAG 2.3.1) | at most 1 large luminance change in any second (frames 136–139, 484, 792). Pass |
| colour after encoding | the night background reads back #060B1A against the site's #080D1C (largest channel error 2). Pass |
| QR code | decodes to https://voluntrack.site from the last frame at full size and at quarter size. Pass |
| words heard | every line matches the script (lowest 0.92: the recogniser spells «organisation» the US way). Pass |
| voice against on-screen words | each line's voice starts 1.3–1.6 frames after its first word appears on screen, measured on the voice stem (target within 2 frames). Pass |
| hook | the first frame already moves: the statement «ANYONE» and the CV with «Vol» being typed. The first word is heard at 0.15 s, «Anyone can write» by 1.0 s, and the whole line «Anyone can write “volunteer” on a CV.» is on screen and heard by 2.6 s. Pass |
| captions file | `../out/captions-en.srt`: 12 captions, one per sentence, at most 2 lines of 42 characters, from the same word times |

## Looked at

| check | result |
|---|---|
| stills of every beat at full size, with the safe zone | statements inside x 90–940, y 269–1248; one accent (blue), red only for the rejected zero |
| sound off (contact sheet at 1 frame per second, `contact.jpg`) | the on-screen statements alone tell the story: CV → zero → planet → three steps → certificate → ID → check → dare → logo |
| transitions | the dive through the zero's counter (frames 115–145), the certificate growing out of the mini card (483–505, one certificate per frame, no doubled text), the verify window (575–595), the zero falling off the CV and into the end card in the same column (766–812) |
| end card | the zero lands in the logo's dashed ring at frame 804 and turns white; wordmark at 814, QR code from 858 to the last frame (2.6 s) |
| facts | every claim re-read on voluntrack.site on 18 Dec 2026 (`../out/sources.md`); the example ID answers «No certificate with this ID» |

## Independent review

See `../review.md`.

## Needs a person

- **Listen** on a phone speaker and on headphones: the narrator's tone (a synthetic voice), the short laugh after
  «Add a zero now.», the score under the voice, the ring snap at 0:26.8.
- **Scan** the end card's QR code with another phone from the screen at arm's length.
- **Read** on a phone at normal brightness: the small labels on the certificate and the verify page are meant to be
  read only as texture, the statements carry the story.
