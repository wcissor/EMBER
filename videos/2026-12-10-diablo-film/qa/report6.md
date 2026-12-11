# QA report: Diablo v6.1, the short cut (English and Azerbaijani)

Checked on 2026-12-11. v6.1 is the v6 film after an independent review; the review's findings and what changed are
below.
- **Numbers.** Every number here is measured from the finished files by `scripts/qa6.py`. The full tables are in
  `measurements6-en.md` and `measurements6-az.md`.
- **Images.** `contact6-<lang>.png`, `pause6-<lang>.png`, `first6-<lang>.png` and `last6-<lang>.png` are not in git.
  Regenerate them with `python3 scripts/qa6.py <lang>`.

**Verdict.** Every measured check passes in both languages. What is left needs your eyes and ears (the list at the
end):
- I cannot hear, so the sound is measured, not listened to.
- I looked at stills, contact sheets and full-size crops of the finished files, not at the film playing.
- A native speaker should read the Azerbaijani before it is published.

## Measured

The two languages share the picture timing and the sound design; where they differ, the Azerbaijani value is in
brackets.

| Check | Result | Target | |
|---|---|---|---|
| Picture | 1080×1080, 1260 frames, 42.0 s; constant 30 fps (every frame step 33.33 ms) | 1080×1080, 30 fps | pass |
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709. The master averages 10.0 Mbps and peaks at 11.4 Mbps in any one second; the preview averages 5.0 Mbps. | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, about 315 kbps in the master | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all six videos | faststart | pass |
| Loudness, after decoding the AAC | Master −14.0 LUFS, −1.7 dBTP, loudness range 6.2 LU (6.1). Preview −14.1 LUFS, −1.5 dBTP. The mix's ceiling is −1.8 dBTP. | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −20.2 LUFS (−20.1), −4.0 dBTP. The effects sit at their level in the full mix, so music can be laid under them. | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0.0 ms offset, correlation 0.9999 (preview 0.9974; 0.9984). Every cue comes from the film's own frame numbers (`build/cues6.<lang>.json`). | in sync | pass |
| Whole-frame hits | 3: the chat field (630), the Saturday field (960) and the bull (1110). Each comes after a tenth of a second of silence; the low end starts 10 ms, 30 ms and 10 ms after its frame. In the gap before each, the master is at −33.7 (−33.4), −75.1 (−75.5) and −40.9 (−41.1) dBFS RMS. | at most 3 | pass |
| Flashes (WCAG 2.3.1) | At most 2 in any second (5 changes of luminance; the stricter count gives 4). Saturated red covers at most 0.14 % of any frame. | at most 3 a second | pass |
| Text contrast | All 12 pairs pass. Lowest: the truth tag on the page, 7.0:1. Labels 7.18–8.03:1; type 13.06–14.61:1; cream on maroon 14.1:1. | at least 4.5:1 | pass |
| Text size | Nothing under 24 px; the chat's channel label went from 22 to 24 px in v6.1 | at least 24 px | pass |
| Copy | 87 strings in each language: none of the brief's banned words, no exclamation marks. The banned words appear nowhere in the film's source either. | the brief's word list | pass |
| Limiting | Master limiter at most 3.4 dB (2.7), under the Saturday field (959–983). Interface-sound limiter at most 3.6 dB (3.9): into the dive (626–628) and on the Saturday field's whoomp (959–962); in Azerbaijani also 3.8 dB as the sentence lands in the bar (233–236). | clean master | pass, listen at 960 |
| Motion blur | 6,201 instants for 1,260 frames. The fastest motion (175 px a frame, as the iris opens into each field) uses 44. On the two hard cuts (75 and 1110) the shutter opens at the cut, so no frame mixes the two shots. Layer hand-overs happen on whole frames, so no frame shows two layers on top of each other. | smooth smears, no stepped copies | pass |
| Grain | 1.04 grey levels on the page, 0.85 (0.86) on the maroon field, 1.04 (1.05) on the end card | fine and even | pass |

## Fixed after the independent review

A separate reviewer, who had no part in making the film, went through the v6 English master frame range by frame
range. They found 4 must-fixes and 8 should-fixes. All 12 are fixed:

| Found in v6 | v6.1 |
|---|---|
| Typing ghosts (229–262): centred text slid on each keystroke, and two keystrokes inside one shutter showed as doubled letters | The sentence grows from a fixed left edge and changes only on whole frames. The hand-over from the large line to the bar's text is on a whole frame too. |
| Smeared text across the film: blur filters on text, on top of the motion blur | No blur filter on text or cards, except the bull's opening focus and the step word's entrance |
| The test list jolted while it was being checked (463–542) | The camera settles first; the list holds still through all four checks |
| The orbiting discs' labels could not be read (174–188) | The orbit is slower and the code card is gone; the labels are sharp |
| The Learn turn was too fast to read (768–788) | "Saturday visits" holds in its ring while the other topics dim, and its circle fades before it becomes the card's chip |
| The Saturday reply was on screen for about 0.75 s | It is readable for about 1.5 s (975–1021) |
| The whole retest held for about 12 frames | The label is faster and the field opens at 952 |
| The new test was checked like any other | It runs its own check, and its New tag lifts as it starts |
| The sentence was never seen whole | It holds whole in the bar for about a second (253–285) |
| Crowding at the top edge, near the tag | The tree, the tools and the test rows fade before the camera passes them; the topics and the chat card sit 40 px lower |
| The plan card was crowded; the infrastructure chip was heavy | No header line; faster rows; the chip is outlined |
| The chat's channel label was 22 px | 24 px |
| The last send pressed an empty bar | The button fills as the bar gathers into it |
| The wordmark's wipe sliced a letter ("Diablc") | The name appears behind a soft edge |
| Hit 2 had no gap and its low end started 199 ms early | A tenth of a second of silence before it, like the other two hits; the bass rests in the roll's beat |
| The code card's line numbers, skew and soft square | The code card is gone; the sentence starts 1.5 s earlier |

Left as they are, on purpose: the chat's frosted glass (v4's design), no web address after "Build yours", "Knowledge"
as a peer of the agents in the tree, the blurred bull on frame 0 (it sharpens in the first second) and the deep
opening field.

## Looked at (by me, on stills and on the finished files)

- **Stills of every scene** before the render (the opening, the plan, the tree, the tests, the Learn turn, the
  retest, the Saturday chat, your turn and the end card), English and Azerbaijani.
- **The reviewed moments in the English master,** with the motion blur: the typing and the hand-over into the bar
  (226–236, frame by frame), the orbit, the test list, the Learn turn (784–795, frame by frame), the Saturday reply,
  the last send and the wordmark. The doubled letters are gone. What still smears does so because it moves: the large
  line shrinking into the bar (226–231) and the rows entering while the camera settles (around 470).
- **Twelve frames of the Azerbaijani master:** every string fits its card, chip or bubble, and ə, ş, ı, ğ, ç, ö, ü
  and İ render.
- **The pause test** (ten fixed frames): each frame is either a designed, readable moment or a fast move (the fly-through
  at 167, the dive at 626).

## Needs your eyes and ears

1. **Listen** to the English master once with headphones, especially: the hard cut at 2.5 s, the drop at 10 s, the
   dive into the chat at 21 s, the Saturday field at 32 s (the limiter works hardest here) and the bull at 37 s.
2. **Watch it play** at full size once. I checked frames, not playback.
3. **A native speaker** should read the Azerbaijani before it is published.
