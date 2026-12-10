# QA report: Diablo, the square film

Checked on 2026-12-10 against the brief and against the reference film's design, which is measured into
`reference/style.md`:
- **Numbers.** Every number below is measured from the finished files by `scripts/qa.py`. The full tables are in
  `measurements.md`: each file's specs, every cue's level against the music, every caption and every contrast pair.
- **Images.** `contact.png`, `pause-test.png`, `first.png` and `last.png` are not in git. Regenerate them with
  `python3 scripts/qa.py`.
- **Independent review.** A separate reviewer, who had no part in making the film, went through the first full render
  frame range by frame range. "Fixed after the independent review" lists what they found and what changed. The
  numbers here are measured after those fixes.

**Verdict.** Every measured check passes. The flash check needs a note:
- **Standard count:** at most 2 flashes in any second, against a limit of 3.
- **Stricter count:** 4 at three moments. I looked at those frames one by one: they are cards and chat bubbles moving,
  and nothing blinks.

What is left needs your eyes and ears (the two lists at the end):
- I cannot hear, so the sound is measured, not listened to.
- I looked at stills, contact sheets and full-size crops, not at the film playing.

## Your request

"Exactly like the reference, but for Diablo, and less like AI output." Here is what that became:
- **Kept from the reference film:** its order of beats, its pacing and its motion language. The 23 scenes land within
  about half a second of its beats, with the same kinds of morph, push and dive.
- **Diablo's own:** every word, number, interface and sound. That means the bull, Newsreader with Geist Mono, maroon
  and cream, and one fictional clinic story that works with the sound off. A sentence builds the clinic's support; it
  is tested, goes live on WhatsApp, the logs show Saturday demand, one more sentence changes it, and each version is
  kept.
- **Less like AI output:** no generated images, no glows, particles or generic node diagrams, and no stock interface.
  The numbers agree everywhere: 46 Saturday requests, 40 tests becoming 41, 8 files.

## Measured

| Check | Result | Target | |
|---|---|---|---|
| Picture | 1080×1080, 1800 frames, 60.0 s; constant 30 fps (every frame step 33.33 ms) | 1080×1080, 30 fps | pass |
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709. The master averages 10.0 Mbps and peaks at 11.6 Mbps in any one second; the preview averages 5.0 Mbps. | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, 320 kbps in the master | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all three videos | faststart | pass |
| Loudness, after decoding the AAC | Master −14.0 LUFS, −1.6 dBTP, loudness range 6.6 LU. Preview −14.1 LUFS, −1.5 dBTP. The mix's ceiling is −1.8 dBTP, which leaves room for platform re-encodes. | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −21.6 LUFS, −4.0 dBTP. The effects sit at their level in the full mix, so music can be laid under them. | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0 samples offset, correlation 0.9999 (preview 0.9987). Every cue is generated from the film's own frame numbers (`build/cues.json`). | in sync | pass |
| Whole-frame hits | 2. The first is the dive landing in the chat field (630); the second is the cut onto the bull (1680). The low end of each starts 10 ms after its frame. In the 2.5 frames before each hit, the master drops to −30.1 dBFS RMS (630) and −40.5 dBFS RMS (1680). | at most 3 | pass |
| Flashes (WCAG 2.3.1) | **Standard count:** at most 2 in any second (4 changes of luminance, two to a flash). It is checked in 225 squares of 135 px, each about a quarter of a 10° field at a phone's viewing distance. **Stricter count:** 4, because it uses every change in two overlapping pairs. The frames behind both counts are under "Looked at". Saturated red covers at most 0.118 % of any frame. | at most 3 a second | pass |
| Text contrast | All 18 pairs pass. **Lowest:** the counter's ochre while it counts, 5.49:1. **Labels:** 7.2–8.0:1. **Truth tag:** 6.95:1 on the page, 10.54:1 on maroon. **Captions:** 12.9–18.1:1. **Code strings:** 8.15:1. | at least 4.5:1 | pass |
| Captions | **Brief minimum:** all 15 meet the 0.8 s minimum; each is on screen for 1.80–3.77 s and held whole for at least 1.10 s. **Read-twice guideline (0.3 s a word + 0.5 s):** 7 meet it; 8 fall 0.03–0.20 s short (see "Known"). | at least 0.8 s (brief) | pass |
| Copy | All 196 strings that `config.ts` exports: none of the brief's banned words, no exclamation marks. The banned words appear nowhere in the film's source either. | the brief's word list | pass |
| Limiting | **Master limiter:** at most 2.2 dB. **Interface-sound limiter:** at most 3.3 dB, at the first infrastructure switch (1125) and 3.1 dB at the "Change it" press (900). | clean master | pass, listen at 900 and 1125 |
| Motion blur | **Instants:** 8,892 for 1800 frames, at most 2 px apart along the fastest motion. Where nothing moves, a frame has 1 instant (411 frames). The dive uses up to 37; the code card's growth (frames 84–85, 255 px a frame) uses the limit of 64. **Hard cuts:** on the two (75 and 1680) the shutter opens at the cut, so no frame mixes the two shots. | smooth smears, no stepped copies | pass |
| Grain | 1.02 grey levels on the page, 0.81 on the maroon field, 1.03 on the end card (the frame-to-frame change in a still, empty patch, divided by √2) | fine and even | pass |
| Frame 0 | The top left decodes to RGB (79, 0, 23), between maroon and the opening field's deep edge | the film's colours survive the encode | pass |

## Looked at (by me, on stills)

**Contact sheet**, one frame a second. The story reads with the sound off:
1. The bull and the name, then a hard cut into the code card.
2. The system's parts orbit and the camera flies through.
3. "Build our clinic's…" types large and drops into the bar.
4. The plan, the agents, the tools, then 6 of 40 to 40 of 40.
5. The channels, then the dive into WhatsApp and the chat.
6. The topics, the Saturday chart and the one-sentence change.
7. The two tracks, then v2 live and v1 saved.
8. The infrastructure switches on, then the eight files and the folder.
9. The versions list is closed by the iris.
10. "One sentence in. A tested system out." and "What will you build?".
11. The press, the bull and the end card.

**Pause test**, 10 frames (99, 404, 540, 1038, 1120, 1226, 1393, 1498, 1609, 1692):
- Every frame is composed and has one focal point.
- Every frame says something specific and can be read at full size.
- 1692 is the bull alone, without words, by design: the lockup follows at 1695.

**The two hard cuts**, frames 73–76 and 1678–1681:
- There is no double image at either cut.
- Frame 75 opens on the code card's smear, which is moving at 255 px a frame.
- Frame 1680 is the bull, sharp, on the page where the maroon disc was.

**The dive**, every frame from 612 to 629:
- The camera centres the WhatsApp tile as it pushes in, and the other channels fade.
- The tile's maroon covers the frame at 629 with no single-frame swap.
- The caption turns cream where the tile passes under it.

**The frames behind the flash counts:**

| Frames | Moment | What I saw |
|---|---|---|
| 426–481 | The tool pills land under the front desk | Maroon pills, about 40 px tall, slide into place one after another |
| 482–513 | The tests come in | The three pills scroll up and out of the top in short steps |
| 618–685 | After the dive | Cream chat bubbles enter one at a time inside the phone card |

None of them blinks. Each counted change is one element moving through a fixed sample square.

**The end scenes**, frame by frame from 1270 to 1800, as they were redrawn:
- **R:** the clinic's folder ("clinic-support/") lands in the maroon circle, and the circle pushes in to become the field.
- **S:** three versions; Live moves to v3, and the iris closes over the list (1440–1457).
- **T:** the promise holds from 1499 to 1586.
- **U:** the empty bar, with a slow push toward its button, and the press.
- **V:** a hard cut onto the bull.
- **W:** the lockup, with the tagline whole from 1728 and "Build yours".

**The truth tag where maroon crosses it**, at frames 1337 and 1339 (the circle pushes in) and at 1444, 1447 and 1450
(the iris): it is light where it sits on maroon and dark on the page, split along the edge.

## Fixed during QA

- **Motion blur across the hard cuts.** It would have averaged both shots of each cut into one frame. On frames 75 and
  1680 the shutter now opens at the cut (`CUT_FRAMES` in `Film.tsx`).
- **The versions list.** It vanished before the iris reached it. It now fades from 1447 to 1455, as the iris edge
  crosses it.
- **The folder glyph.** It was small at 88 px; it is now 108 px.
- **The flash count.** It used each change of luminance in two overlapping pairs. `qa.py` now also gives the standard
  count (two changes to a flash), and names the frames of each.

## Fixed after the independent review

The reviewer checked the first full render, without motion blur. Their verdict was "not ready": 7 must-fix, 6
should-fix and 13 nits.

| Finding | What changed | Where to look |
|---|---|---|
| **M1.** The name was typed over the bull | The name types out from behind the mark's right edge | 20–60 |
| **M2.** A disc crossed the caption | The discs leave by the top and the sides, clear of the caption band and the tag | 190–225 |
| **M3.** The dive aimed at the wrong tile and ended in a one-frame flash | The camera centres WhatsApp while it pushes in, and the tile's maroon covers the frame over about 10 frames | 600–632 |
| **M4.** The demo sentence could not be read | The whole sentence holds in the bar, then heads the plan card | 280–288, 303–350 |
| **M5.** The truth tag was 17 px capitals, typed on | 28 px Geist Mono, sentence case, whole from frame 78, 65 px from the top and right | 78–1650 |
| **M6.** Labels were 15–22 px | Chips and labels are 24 px mono or larger, and the scene C discs are 28 px. Exceptions are under "Known". | throughout |
| **M7.** "Tests passed: n/40" used the reference film's words | "n of 40 / conversations pass", at the lower left | 480–570 |
| **S1.** Content popped and doubled as morphs began | The contents fade before the shapes change | 137–139, 722–724, 1198–1202, 1254–1256 |
| **S2.** 10 of 15 captions were short of the reading rule | "Logs show what people ask for." now starts at 720, as the chat collapses. "Say it in one sentence." is shorter. The gaps between captions are closed. | captions |
| **S3.** Key text left before it could be read | **Promise:** held from 1499 to 1586. **Tagline:** shown whole from 1728. **The change:** complete in the bar from 929 to 945, then on screen again as v2 in the versions list (1380–1447). **Chat payoff:** whole from 675 to 715, about 1.3 s, up from 1.1 s; still short (see "Known"). | as listed |
| **S4.** Empty frames and decoration that read as AI output | **Scene B:** the wireframe tunnel is gone. **Chart:** draws from its first frame. **Scene R:** the clinic's folder replaces the key in dashed rings. **The bull:** a hard cut, with no morphing blob. | 75–225, 795–870, 1275–1350, 1680 |
| **S5.** Pending test rows were 4.21:1 | Muted #664650 (7.2:1) with an empty dot | 480–570 |
| **S6.** The empty bar held still for 3.1 s | About 2 s now, with a slow push toward the button | 1588–1650 |

**The nits:**

| Nit | Now |
|---|---|
| Corner wedges as the page opens (735–736) | Reduced. The circle opens from left of centre, so the right-hand corners clear last. At 735 a wedge of about 60 px is left in the bottom-right corner; it is gone at 736. The tag takes the page's colours pixel by pixel. |
| The chart line showed through the insight card (874–878) | The card comes in opaque |
| Counters clipped during the pan (976–980) | They appear after the pan |
| Pause between the versions list and the iris (1438–1443) | The iris takes the list away |
| The tag's contrast dropped for one frame (1448) | Coloured pixel by pixel, light on maroon |
| Tools named three ways | The plan's tools (Calendar, Patient records, WhatsApp) match the three tool pills one for one; the code names the first two |
| v3 "Move it to the new model." | "Remind patients the day before." |
| True peak at exactly −1.0 dBTP | −1.8 dBTP ceiling; −1.6 dBTP after AAC |
| `beats.md` differed from `config.ts` | Rewritten to match |

The remaining nits are under "Known".

## Known and left as is

- **Type under 24 px**, where the space is fixed:
  - the chat card's channel line, 22 px
  - the plan's row numbers, 22 px
  - file names in the files grid, 21 px, so that they fit 205 px tiles
  - the code on the code card, 23 px mono
- **Captions.** 8 are 0.03–0.20 s short of the read-twice guideline. Each is tied to its scene's beat in the reference
  film's pacing, and all of them meet the brief's 0.8 s.
- **The chat's last bubble.** "Booked: Friday, 10:30. See you then." is whole for about 1.3 s (675–715); its six words
  need 2.3 s to read twice. The caption above it carries the scene.
- **Frames 347–349.** The "Front desk" node lifts out of the plan's first row, motion-blurred, across the rest of that
  row's text. It is the word becoming the node.
- **Knowledge in the agents' tree.** It is still one of the front desk's three children, with a file icon.
- **"Live · v1" after the merge.** It recedes to a pale grey on purpose, as the old track.
- **No web address after "Build yours".** There is no confirmed address to show, and the brief does not ask for one.

## Needs your eyes

- **Watch the film playing at full size**, especially:
  - the hard cut into the code card (2.5 s)
  - the dive into WhatsApp (20–21 s)
  - the iris over the versions (48 s)
  - the cut onto the bull (56 s)
- **The truth tag.** Is "Preview · Demo data" right for what is live today?
- **The pace.** 23 scenes in 60 s, as in the reference film.

## Needs your ears

- **The score and the interface sound** are synthesized in code. I measured them; I have not heard them.
- **The interface-sound limiter** pulls 3.1–3.3 dB at the "Change it" press (30 s) and the first infrastructure switch
  (37.5 s). Listen for pumping there.
- **The two hits**, at the dive's landing (21 s) and on the bull (56 s).
