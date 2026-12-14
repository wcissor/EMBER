# «Şənbə sirri» / The Saturday secret — sources

Checked on 14 Dec 2026. The skit is fiction and reads as fiction; nothing on screen is product data.

## Fiction

| on screen or heard | what it is |
|---|---|
| mum, the son, the two volunteers on the beach | fiction: toy-like 3D characters drawn in code, no real person. Both voices are synthetic (Voices) |
| «8 am», «In December», every Saturday | fiction: the story's details |
| the job board: «Jobs near you», «Search: Baku», «Shop assistant», «Café barista», «Office junior», «Baku · Full-time / Part-time», the red «Experience required» tags | fiction: a generic job board drawn for the skit, no real company, site or listing |
| the CV: «My CV», «High school, Year 11», «No experience yet» (crossed out), «Beach clean-up volunteer», «Mavi Ləpə Initiative», «Saturdays · 3 months», «Teamwork · Sorting and logging» | fiction: the son's CV |
| the newspaper's masthead «NEWS» | fiction: a plain word, not any real paper's or newsletter's title, logo, type or layout |
| the three organisations in the catalog | fiction: invented for the series, searched on the web (below) |

## Invented organisations

The same names as in «Əsl husser» (English version): Azerbaijani names, with only the generic part translated. Each
English name was searched as an exact phrase on 9 Dec 2026 at about 03:20 UTC, also with its spelling without
Azerbaijani letters. None matched a real organisation. Not searched again for this reel.

| organisation | role in the catalog (category · age · format) |
|---|---|
| Mavi Ləpə Initiative | Beach clean-up volunteer (Environment · 14+ years · Offline); also the son's CV entry |
| Sətir Youth Club | Reading hour volunteer for schoolchildren (Education · 15+ years · Offline) |
| Səkkizinci Addım Sports Union | Youth run water station (Sports & Health · 16+ years · Offline) |

## VolunTrack's interface (the phone)

Drawn in code to match voluntrack.site's English catalog, read on 8 Dec 2026 for «Əsl husser»
(`remotion/src/ui/Screens.tsx`): «Open roles», «Filter by your exact age, interests, and participation format.», the
category chips «All», «Environment», «Education», the category names and colours, the age and «Offline» format labels.
One colour is changed: Environment's green is #147A3A instead of the site's #15803D, a touch darker so its label reads
at 4.8:1 on its tint.
There's no capture of the live site, no production data and no count. The site's code was not changed.

The logo on the phone and the end card is VolunTrack's own 2026 logo, traced to vectors for an earlier part of the
series (`remotion/src/ui/logoData.ts`).

## Claims

| claim | where | source |
|---|---|---|
| «VolunTrack. Free roles in Baku and online. A moderator checks every one.» | the son's last answer (voice and captions) | voluntrack.site hero text (EN): "Volunteer roles in Baku and online. All free, all checked by a moderator.", read 8 Dec 2026. VolunTrack's own claim |
| «How much do they pay you?» — «Nothing.» | mum and the son | volunteering is unpaid; the roles are free to join (the same hero text) |
| «Every job ad I open says “experience required.”» | the son | his complaint in the story, not a statistic |
| voluntrack.site | end card, caption | the live site |
| the QR code | end card | encodes https://voluntrack.site, the same code as on «Qonşunun qızı»'s end card (`remotion/scripts/make_qr.mjs`, error correction M). Read back from the last frame of each finished file on 14 Dec 2026 (`out/qa/report.md`) |

## Reference videos

Two videos supplied by the user on 14 Dec 2026, used for study only: one for the look (a toy-like 3D ad), one for the
storytelling method (open loops, a second voice asking the viewer's questions). No frame, line, character, sound or
name from either is in this project or in any file in the repo.

## Voices

Made locally on this machine, free: no paid generation.

| character | how | lines |
|---|---|---|
| mum | Chatterbox Turbo (ONNX, MIT), cloning a 7.9 s clip of the series' designed mum voice «Ana (Qonşunun qızı)» (from «Qonşunun qızı», `../2026-11-24-qonsunun-qizi/public/audio/takes/az/ana.mp3`, no real person). For every line, the same Kokoro voice (af_jessica, Apache 2.0) steers the language model's rhythm, so her accent and pitch match from line to line; the timbre stays hers | hA, hC, m1–m8 |
| the son | a new synthetic voice: Kokoro bm_lewis (Apache 2.0) raised 1.5 semitones, used as Chatterbox Turbo's reference. The series' earlier voice for him was a library voice of a real person, so it was not copied | hB (whispered), s1–s5 |

The chosen take of each line, with its seed, is in `scripts/voice/lines.json`; how the reference clips are made is in
`scripts/voice/make_refs.sh`. Each take was checked by transcription (every word heard) and by closeness to its
reference voice (`scripts/voice/eval_takes.py`).

## Sound

Everything is synthesized in code (`scripts/make_audio.py`): the score (upright bass, pizzicato, brushes, keys, bells,
a pad), the sea, the wind, the room, and every foley sound (steps, door, cloth, glasses, newspaper, bottle, bag, phone
cards, stamps). No sample library and no licensed music.
