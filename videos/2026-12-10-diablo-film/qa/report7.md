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
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709. The master averages 10.0 Mbps and peaks at 12.2 (12.3) Mbps in any one second; the preview averages 5.0 Mbps. | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, about 313 kbps in the master | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all six videos | faststart | pass |
| Loudness, after decoding the AAC | Master −14.0 LUFS, −1.7 dBTP, loudness range 5.3 (5.2) LU. Preview −14.1 LUFS, −1.6 (−1.4) dBTP. The mix's ceiling is −1.8 dBTP. | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −20.6 LUFS, −4.0 dBTP. The interface sound sits at its level in the full mix, so music can be laid under it. | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0.0 ms offset, correlation 0.9998 (preview 0.998). Every cue comes from the film's own frame numbers (`build/cues7.<lang>.json`). | in sync | pass |
| Whole-frame changes | 3. Two hits: the cut to Diablo's message on the maroon field (240) and the bull (840). Each comes after a tenth of a second of silence; the low end starts 10.5 and 10.6 ms after its frame. In the gap before each, the master is at −72.6 and −90.0 (−85.5) dBFS RMS. The third is the page opening out of the refund button (303–307), from the field back to the page. | at most 3 | pass |
| Flashes (WCAG 2.3.1) | At most 2 in any second (4 changes of luminance; the stricter count gives 3). Saturated red covers at most 0.035 % (0.028 %) of any frame. | at most 3 a second | pass |
| Text contrast | All 11 pairs pass. Lowest: "What's next?" in the bar, 5.31:1 (5.3:1), then the message's time, 5.44:1 (5.41:1). Labels 7.18–8.03:1; type 13.06–14.61:1; the message on its card 10.51:1 (10.5:1); cream on maroon and maroon on cream 14.1:1. | at least 4.5:1 | pass |
| Text size | Nothing meant to be read is under 24 px: the message's time, Mom's name and the plans line 24 px, the new agent's lines 26 px, the evening divider 28 px, the counts, the clock and the messages 30 px, the steps 32 px, the team and the bar 33–34 px, Diablo's message 48 px. The pulled-back view of the whole day is small on purpose for 1.7 s (682–732). Then the camera holds the team at 1.05 (744–770): rows about 35 px, the counts and the clock 31.5 px. | at least 24 px | pass |
| Copy | 36 strings in each language: none of the brief's banned words, no exclamation marks. The banned words appear nowhere in the film's source either. No charts or graphs. | the brief's word list | pass |
| Limiting | Master limiter at most 2.24 dB, on the tap that drops the groove in (300–317). In Azerbaijani at most 2.22 dB, where the bar gathers into its button and the bull lands (825–849); 1.9 dB on the tap. The interface-sound limiter at most 2.3 dB, where the new agent's row lands in the team on the crash (719–721). | clean master | pass, listen at 10 s, 24 s and 28 s |
| Motion blur | 8,941 instants for 990 frames. In the scenes rendered after the review (A, B, D, E, F, H, I) they sit at most 1 px apart along the fastest motion; in C, G and J, 2 px. Up to 64 in a frame, in the fastest moves: the words dropping into the bar (47–49), the first message flying up (98–100), the card opening (106–108), the page opening out of the message (303–306), the second message rising (458–459), the new agent's card opening (466–468), the dive (778–782), the bar gathering into its button (827–829) and the button growing (834–835). On the two hard cuts (240 and 840) the shutter opens at the cut, so no frame mixes the two shots. No blur filter on any text. | smooth smears, no stepped copies | pass |
| Grain | 1.03 (1.04) grey levels on the page, 0.90 on the maroon field, 1.05 (1.04) on the end card | fine and even | pass |

## Fixed before the review

- **The new agent's row lifting off its card (703–705).** The lifted copy appeared at 705 already scaled up, and the
  shutter of that frame caught it half there: a doubled, see-through "Mom's pills" for one frame. The copy now starts
  at 703 as an exact copy of the card's header (same tile, name and live dot, no shadow) and lifts from there; the
  motion blur gives 703 its own instants. Scene H was rendered again in both languages.
- **The interface-sound limiter** worked up to 6.3 dB where the row lands on the crash (719–723), 3.8 dB under the
  second ask's typing and 3.4 dB on "Ready". Those three cues are now 4, 2 and 2 dB lower; the limiter works at most
  2.3 dB.

## Fixed after the independent review

A reviewer with a clean context went through every fast move of both masters frame by frame and checked the whole
film on contact sheets. It found nothing must-fix. What changed:

- **The team grew at a size nobody could read (672–770).** The whole beat played at the overview's 0.53 scale, so
  the rows, the new count and the agent's lines were 14–17 px. Now, once the new row lands (720), the camera moves in on the
  team card over 24 frames and holds it from 744 to 770 at 1.05: rows about 35 px, the counts and the clock 31.5 px,
  the title 36 px. The new row's count turns to 1 as the camera arrives (735), with a soft tock, and a soft whoosh
  carries the move in. The pulled-back view of the whole day stays small on purpose, for 1.7 s (682–732).
- **The morning message was too long to read before the tap (244–300).** "Good morning." is gone in both languages, so
  7 words and the two buttons get the same 1.9 s (it was 9 words).
- **The second ask slid sideways inside the bar and ran into the send button (454–463).** The conversation now scrolls
  from the send (450) instead of after the lift, so the bubble's place is above the bar before it arrives. The words
  rise straight out of the bar (clear of it by 456) and never touch the button.
- **Steps not yet done were worded as done, at about 2:1 contrast (305–360).** A step's words now appear only when its
  tick lands, in full contrast. Until then a light bar holds the place beside the spinner.
- **The team card still said 07:30 in the evening.** While the card is off screen (540), the clock moves on to 20:00
  and the moon comes back, and the counts move on to 74, 22 and 19: the shop kept running all day.
- **Stacked copies in paused frames** (45–49, 97–101, 111–117, 458–463, 466–469). The motion blur now places its
  instants at most 1 px apart along the fastest motion, instead of 2 px, in every scene rendered again (A, B, D, E, F,
  H, I). C, G and J keep the instants they were rendered with. What a paused frame still shows is the smear itself:
  the moon's outline keeps its edges at both ends of its travel (112–114). Frame 112 matches my own average of its
  29 instants, rendered one by one.
- **The collapsing bar cut through "What's next?" (827).** The placeholder now fades out over the 4 frames around the
  press (823–827), before the bar gathers into its button.
- **The pill's live dot faded out over the corner of the header tile (108–111).** It now fades out in the 3 frames
  after the pill starts to open (106–109), before the tile reaches it.

Kept as they are:
- **The carried row crossing the steps card (712–714)** reads fine at speed. Paused, the denser blur makes it a smooth
  smear.
- **The page opening across the message (305)** comes with this kind of reveal, as the reviewer said.
- **"Checks the work"** shows only as the ticks and "Ready". Nothing on screen shows a check happening. That is the
  owner's call.

## Looked at (by me, on stills and on the finished files)

- **Stills before the render** of every moment that changed in the rework, in both languages (0, 8, 16, 24, 40,
  89–93, 300, 360, 410, 449–453, 500, 520, 535, 560, 790, 800, 810), and of the lift frame by frame (702–722).
- **The English render, with the motion blur,** at 42 moments from 0 to 960, and the lift (703–710) frame by frame.
- **After the review:** stills of every fix in both languages before rendering again. Then, in the new English scenes,
  the opening card (105–117), the message (250–300), the steps (318–366), the second message frame by frame
  (450–468), the carried row and the push-in (705–770) and the end of the bar (776–829). In the Azerbaijani master,
  the same moments at 12 frames. The join between the old and new scene files (164–165) matches.
- **The pause test** (ten fixed frames): each is a designed, readable moment or a move in progress.

## Needs your eyes and ears

1. **Listen** to the English master once with headphones, especially: the cut to Diablo's message at 8 s, the tap on
   the refund at 10 s (the master limiter works hardest here), the new agent at 15–18 s, Mom's answer at 20 s, the
   row landing in the team and the camera moving in at 24 s, and the bar gathering into its button and the bull at
   27.5–28 s (where the Azerbaijani master's limiter works hardest).
2. **Watch it play** at full size once. I checked frames, not playback.
3. **A native speaker** should read the Azerbaijani before it is published ("AI" or "Sİ", "Komanda", "Sənin AI sağ
   əlin.", "İçdim, balam.").
4. **The owner** should confirm the end card's claims ("Personal and business plans"; "Fərdi və biznes planları ·
   Azərbaycan dilində"), what the film shows Diablo doing (answering a shop's customers, taking orders, arranging
   deliveries, refunding after a tap, messaging a customer, booking a courier, texting a family member), naming
   Instagram, and the made-up counts (31, 9 and 9 overnight; 74, 22 and 19 by the evening).
