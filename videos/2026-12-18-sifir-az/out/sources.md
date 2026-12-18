# «Sıfır» — sources

Checked on 18 Dec 2026. The skit is fiction and reads as fiction. The only real thing on screen is VolunTrack's own
verify page, captured from the live site; every result, hour and person is invented.

## Fiction

| on screen or heard | what it is |
|---|---|
| the officer and the student | fiction: toy-like 3D characters drawn in code, no real person. The voices are synthetic (Voices) |
| «300 saat» on the CV; «30 saat» printed under it, with a blue cut-out «0» glued into the gap | invented hours, to show a zero being added |
| the CV («CV», «KÖNÜLLÜLÜK», the hours) | a generic CV drawn in code, no person, no school, no organisation |
| the nameplate «QƏBUL KOMİSSİYASI» (admissions committee) and the office | a generic admissions office drawn for the skit, no real school or university |
| the view from the window: a city on a hill with three flame-shaped towers | an illustration that suggests Baku, drawn in code as flat silhouettes. Not a picture of a real building, not anyone's logo |
| the newspaper's masthead «NEWS» (a prop kept from the series) | a plain word, not any real paper's title, logo, type or layout |
| the zero peeling off, falling and rolling out of the door | the joke, not a claim |

## The verify page (real) and the result (drawn)

| on screen | what it is |
|---|---|
| the verify page in the officer's phone | real screenshots of voluntrack.site/verify in Azerbaijani, on a phone-sized viewport (432×768 at 2.5×): the page, the ID field in focus, the example ID typed one character per screenshot, then «Yoxla» hovered and pressed (`scripts/capture_verify.js`, 18 Dec 2026). The page's own words, as captured: «Məktəblər və universitetlər üçün», «SERTİFİKATI YOXLA», «VolunTrack sertifikatının altındakı ID-ni yazın.», «Yoxla», «NECƏ İŞLƏYİR», «Hesab lazım deyil. Yoxlama pulsuzdur.» The captures stay out of git; the script makes them again. Over them we draw only a white ring where a finger taps |
| the ID «VT-00047-0019-2612-5C1D8E» | invented in the site's format. Checked on 18 Dec 2026: voluntrack.site/verify/VT-00047-0019-2612-5C1D8E answers «Belə sertifikat tapılmadı» (no such certificate), so it belongs to no one; `scripts/capture_verify.js` checks this again on every capture |
| the sheet «Təsdiqlənmiş saatlar · 30 saat · NÜMUNƏ» | drawn in code in the site's type and colours, labelled «NÜMUNƏ» (example). It is not the site's result page: for this ID the site answers «Belə sertifikat tapılmadı». It rests on the verify page's own description of a result (English page, read 18 Dec 2026): «You’ll see the volunteer’s name, hours, roles and the organisations that confirmed them.» |

## Claims

| claim | where | source |
|---|---|---|
| «Yoxlama pulsuzdur.» (checking is free) | the officer's line, voice and captions | voluntrack.site/verify (az): «Hesab lazım deyil. Yoxlama pulsuzdur.», read 18 Dec 2026. VolunTrack's own claim |
| «Sertifikatın ID-si?» | the officer's line | every VolunTrack certificate carries an ID (verify page, English, read 18 Dec 2026: «Every VolunTrack certificate has a unique ID starting with VT- at the bottom.») |
| «VolunTrack. Saatlar yoxlanılır.» (VolunTrack. Hours get checked.) | the end card and its line | our line for the end card. It rests on the verify page quoted above: anyone can type a certificate's ID and see the hours the organisations confirmed |
| «Sıfır artıran dostunu işarələ» (tag the friend who adds a zero) | the end card | the call to action, not a claim |
| voluntrack.site | end card, caption | the live site |
| the QR code | end card | encodes https://voluntrack.site, the same code as on the series' earlier end cards (`remotion/scripts/make_qr.mjs`, error correction M). Read back from the last frame of the finished file (`out/qa/report.md`) |

## Voices

Three synthetic library voices from vidIQ's voiceover tool, used as they are (no cloning, no voice of a real person
copied), made as one dialogue file and split per line:

| character | voice | lines |
|---|---|---|
| the officer | Abbas | b1–b5 |
| the student | Ibrahim Mammadli | s1–s3 |
| the narrator (end card) | Arif | n1 |

What each says is in `remotion/src/beats.json` (`tts`); the words heard in the finished file are checked against it
in `out/qa/speech.md`.

## Sound

Everything is synthesized in code (`scripts/make_audio.py`): the office's room tone and the city behind the window,
the wall clock, every foley sound (paper, the chair, the sweat drop, the gulp, phone taps, the head scratch, the tape
peeling, the zero landing and rolling, the corridor), and the score (upright bass, pizzicato, brushes, bells, a pad).
No sample library and no licensed or trending music.

## Fonts

Plus Jakarta Sans, voluntrack.site's own font (`licenses/LICENSES.md`).
