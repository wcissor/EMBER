# QA report: Diablo v7, a chief of staff (English and Azerbaijani)

Checked on 2026-12-11.
- **Numbers.** Every number here is measured from the finished files by `scripts/qa7.py`. The full tables are in
  `measurements7-en.md` and `measurements7-az.md`.
- **Images.** `contact7-<lang>.png`, `pause7-<lang>.png`, `first7-<lang>.png` and `last7-<lang>.png` are not in git.
  Regenerate them with `python3 scripts/qa7.py <lang>`.

**Verdict.** Every measured check passes in both languages. What is left needs your eyes and ears (the list at the
end):
- I cannot hear, so the sound is measured, not listened to.
- I looked at stills, contact sheets and frame-by-frame crops of the finished files, not at the film playing.
- A native speaker should read the Azerbaijani before it is published.
- The owner should confirm the end card's claims and what the film shows Diablo doing (see the last section).

## Measured

The two languages share the picture timing and the sound design; where they differ, the Azerbaijani value is in
brackets.

| Check | Result | Target | |
|---|---|---|---|
| Picture | 1080×1080, 990 frames, 33.0 s; constant 30 fps (every frame step 33.33 ms) | 1080×1080, 30 fps | pass |
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709. The master averages 9.9 Mbps and peaks at 11.4 Mbps in any one second; the preview averages 5.0 Mbps. | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, about 313 (314) kbps in the master | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all six videos | faststart | pass |
| Loudness, after decoding the AAC | Master −14.0 LUFS, −1.7 dBTP, loudness range 5.3 LU. Preview −14.1 LUFS, −1.7 (−1.6) dBTP. The mix's ceiling is −1.8 dBTP. | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −20.5 (−20.6) LUFS, −4.0 dBTP. The interface sound sits at its level in the full mix, so music can be laid under it. | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0.0 ms offset, correlation 0.9998 (preview 0.998). Every cue comes from the film's own frame numbers (`build/cues7.<lang>.json`). | in sync | pass |
| Whole-frame hits | 2: the cut to Diablo's message on the maroon field (240) and the bull (840). Each comes after a tenth of a second of silence; the low end starts 10.5 ms after its frame (10.4 ms on the AZ bull). In the gap before each, the master is at −72.6 and −89.1 (−89.4) dBFS RMS. | at most 3 | pass |
| Flashes (WCAG 2.3.1) | At most 2 in any second (4 changes of luminance; the stricter count gives 3). Saturated red covers at most 0.05 % of any frame. | at most 3 a second | pass |
| Text contrast | All 11 pairs pass. Lowest: "What's next?" in the bar, 5.3:1 (5.29:1), then the message's time, 5.41:1 (5.44:1). Labels 7.18–8.03:1; type 13.06–14.61:1; the message on its card 10.46:1; cream on maroon and maroon on cream 14.1:1. | at least 4.5:1 | pass |
| Text size | Nothing meant to be read is under 24 px: the message's time, Mom's name and the plans line 24 px, the new agent's lines 26 px, the evening divider 28 px, the counts, the clock, the steps and the messages 30 px, the team and the bar 33–34 px, Diablo's message 48 px. The pull-back (680–770) shows the whole day small on purpose. | at least 24 px | pass |
| Copy | 36 strings in each language: none of the brief's banned words, no exclamation marks. The banned words appear nowhere in the film's source either. No charts or graphs. | the brief's word list | pass |
| Limiting | Master limiter at most 2.25 dB (1.89 dB), on the tap that drops the groove in (300–317). The interface-sound limiter at most 2.3 dB, where the new agent's row lands in the team on the crash (719–721). | clean master | pass, listen at 10 s and 24 s |
| Motion blur | 5,154 instants for 990 frames, up to 64 in a frame where the page opens out of the message (303–305) and where the bar gathers into its button (828–829). On the two hard cuts (240 and 840) the shutter opens at the cut, so no frame mixes the two shots. No blur filter on any text. | smooth smears, no stepped copies | pass |
| Grain | 1.03 grey levels on the page, 0.90 on the maroon field, 1.05 on the end card | fine and even | pass |

## Fixed before the review

- **The new agent's row lifting off its card (703–705).** The lifted copy appeared at 705 already scaled up, and the
  shutter of that frame caught it half there: a doubled, see-through "Mom's pills" for one frame. The copy now starts
  at 703 as an exact copy of the card's header (same tile, name and live dot, no shadow) and lifts from there; the
  motion blur gives 703 its own instants. Scene H was rendered again in both languages.
- **The interface-sound limiter** worked up to 6.3 dB where the row lands on the crash (719–723), 3.8 dB under the
  second ask's typing and 3.4 dB on "Ready". Those three cues are now 4, 2 and 2 dB lower; the limiter works at most
  2.3 dB.

## Fixed after the independent review

REVIEW_SECTION

## Looked at (by me, on stills and on the finished files)

- **Stills before the render** of every moment that changed in the rework, in both languages (0, 8, 16, 24, 40,
  89–93, 300, 360, 410, 449–453, 500, 520, 535, 560, 790, 800, 810), and of the lift frame by frame (702–722).
- **The English render, with the motion blur,** at 42 moments from 0 to 960, and the lift (703–710) frame by frame.
- **The pause test** (ten fixed frames): each is a designed, readable moment or a move in progress.

## Needs your eyes and ears

1. **Listen** to the English master once with headphones, especially: the cut to Diablo's message at 8 s, the tap on
   the refund at 10 s (the master limiter works hardest here), the new agent at 15–18 s, Mom's answer at 20 s, the
   row landing in the team at 24 s and the bull at 28 s.
2. **Watch it play** at full size once. I checked frames, not playback.
3. **A native speaker** should read the Azerbaijani before it is published ("AI" or "Sİ", "Komanda", "Sənin AI sağ
   əlin.", "İçdim, balam.").
4. **The owner** should confirm the end card's claims ("Personal and business plans"; "Fərdi və biznes planları ·
   Azərbaycan dilində"), what the film shows Diablo doing (answering a shop's customers, taking orders, arranging
   deliveries, refunding after a tap, messaging a customer, booking a courier, texting a family member), and naming
   Instagram.
