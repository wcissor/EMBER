# «Sıfır»: the independent review and what changed

On 18 Dec 2026 a separate reviewer, starting with no context, checked the first version with voices: 737 frames,
24.6 s. It changed no files. Each finding is listed below with what was done about it. Frame numbers are film frames.

Frames 0–585 are the same in both versions. Only the end card is shorter: it now runs from f586 to f706, so the film
is 707 frames, 23.6 s. Measurements marked "now" are from the finished files (`report.md`, `speech.md`) or from frames
taken from `sifir-az.mp4`.

## Must-fix

| # | found | done | now |
|---|---|---|---|
| 1 | Some captions came up after their word had been said: s3 «Sıfır…» 15 frames late, «yəqin yolda düşüb.» 6 frames late, s1 «300.» 5 frames late. Speech recognition places a word's start late when it follows a pause or a laugh | `scripts/build_timeline.py` now moves each word's start back to where the voice rises out of the pause before it, using the take's own mouth-opening curve and looking back at most 18 frames. `scripts/qa_speech.py` now checks every caption chunk against the voice onset measured in the finished file and fails if they are more than 2 frames apart. Run on the old timeline, the check flags exactly these three lags (+5, +15 and +6 frames) | «Sıfır…» f368, «yəqin…» f399, «300.» f79, where the reviewer measured the voice at f368, f398 and f79. Every chunk is within 2 frames (`speech.md`) |
| 2 | Captions sat on the student's chin and mouth in the smug, sweat and excuse close-ups (caption pill at y 1131–1226) | New cameras. Smug is now a medium shot with a wider lens; pulling the camera back far enough instead put it through the wall. Sweat aims 0.25 lower. Excuse is framed wider and slightly lower | At f62, 90, 185, 205, 372, 410 and 430 the face ends above y 1131 and the pill sits on the shirt. Sweat is the tightest: the jaw meets the pill's top edge |
| 3 | «edərsən.» stood alone as the last caption, cut off from «zəng» | A line can now set `breaks` in `remotion/src/beats.json`: word indices where a new caption must start. `chunksOf` respects them, and so does the timing check. b5 splits as «Tapanda» \| «zəng edərsən.» | «Tapanda» from f530, «zəng edərsən.» from f545 |

## Should-fix

| # | found | done | now |
|---|---|---|---|
| 4 | «NÜMUNƏ», the only sign that the result is an example, was 28 px in the sheet's corner | Set at 44 px with a 4 px accent border, on the «30 saat» row | Readable together with the «30» |
| 5 | The officer's phone was half out of frame, under the app's like and comment buttons, so the build-up to the check was hidden | New arm pose: the phone is raised beside his face, and the verify page opens out of it | Phone at about x 774–918, y 705–958 |
| 6 | The ending was long and quiet: the end card stood still for 4.1 s, and the no-music file was digital silence for its last 2.4 s | The end card now holds 42 frames after the narrator's line instead of 72. The room tone runs to the last frame in both files, 8 dB down under the end card, and fades out over the last 0.5 s | The end card is on screen for 4.0 s, and the QR code decodes from f594 to the last frame (3.8 s). In the no-music file's last 1.5 s the level is −43, −49 and −56 dBFS per half second, with no digital-zero samples |
| 7 | Needs a native speaker to listen: «Bəli» may be heard as «Vəli» (a man's name), and «ID-si» as «idəsi» | **Open.** Only an Azerbaijani speaker can settle this | Speech recognition still writes «Vəli» (s1, 0.67). If a listener hears it too, s1 needs a new take. That costs vidIQ credits and waits for an OK |

## Nits

| # | found | done |
|---|---|---|
| 8 | The hook barely moved in its first second, and the «300 saat» caption repeats what the CV says | The push-in now starts at full speed on frame 0, easing out over the hook. Mean frame change in the first second is 1.7, up from about 1.1, and 2.3–3.4 over the first 5 frames. The caption stays: it is the officer reading the CV aloud |
| 9 | The «Yoxlama pulsuzdur.» caption drew over the verify page as it opened | The caption now ends when the page starts to open |
| 10 | The nameplate «QƏBUL KOMİSSİYASI» sits outside the safe zone | Kept as set dressing. Who the officer is comes across from the room and the POV title |
| 11 | The head-scratching hand was out of frame in excuse, and the student never reacts to «Tapanda zəng edərsən.» | The wider excuse framing brings the hand in. No reaction shot was added: the film cuts from the officer's line to the end card, and a reaction would make longer the ending the review asked to shorten |
| 12 | Drop the end card's pill «Sıfır artıran dostunu işarələ» | Kept. Tagging a friend is the share this skit is built for, and the QR code still decodes on every frame checked from f594 on |
| 13 | Posting kit: add a note about auto-captions and the SRT, change the cover frame, check «olur»/«olar», consider #abituriyent | All done in `posting-az.md`. «olar» is flagged there for the Azerbaijani reader. Which of #bakı or #baku has more posts is left to check in the app |
| 14 | The «-light» copy wasn't lighter | Now encoded at 2.5 Mbit/s: 7.1 MB, against 12.4 MB for the master |
| 15 | Housekeeping: this file was missing; `sources.md` listed a «NEWS» newspaper that isn't in this film; the typing keys couldn't be heard | This file exists now. The «NEWS» row is gone. The keys are 8 dB louder |

## Still needs a person

- The voice acting and the comic timing.
- «Bəli» against «Vəli», and «ID-si».
- «VolunTrack» as the narrator says it (speech recognition hears «Voluntrək»).
- How the music sits under the voices on a phone speaker.

The QR code has been read only from the file itself, not by a phone camera pointed at a screen.
