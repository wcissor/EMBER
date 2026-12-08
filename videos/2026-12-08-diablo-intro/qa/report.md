# QA report: Introducing Diablo, version 2

Checked on 2026-12-08 against the brief, the QA gate and your notes on version 1:
- Every number below is measured from the finished files by `scripts/qa.py`. The full tables are in `measurements.md`: every cue's level, every file's specs and every contrast pair.
- The images are `contact.png`, `pause-test.png`, `first.png` and `last.png`. They are not in git; regenerate them with `python3 scripts/qa.py`.
- A separate reviewer, who had no part in making the film, then went through it frame range by frame range against the brief. What they found and what changed is under "Fixed after the independent review"; the numbers below are measured after those fixes.

**Verdict.** Every measured check passes. What is left needs your eyes and ears (the two lists at the end):
- I cannot hear, so the sound is measured, not listened to.
- I looked at stills, contact sheets and full-size crops, not at the film playing.

## Your notes on version 1

| Your note | What changed | Where to look |
|---|---|---|
| The connections look bad, like AI slop | Straight maroon lines: vertical between the rows, horizontal within a row, an elbow where a line has to turn. No curves, circles or end dots. Each line draws itself to its slot as its piece lands. The status lights are small badges on the pieces' icons, away from where the lines leave the cards. | 8–12 s as they draw, then every frame to 32 s |
| More dynamic, more energetic | 120 BPM with drums. The camera follows the build: it pushes in, tilts down to the foundation, pulls out to the whole system and moves it left for the proof. Statements rise word by word, fast moves smear with motion blur, and the three whole-frame hits land on the strongest beats. The film is 40.5 s (was 43.5 s). | the whole film |
| Delete the logo from the writing bar | Both writing bars are glass with the text and a send button, and nothing else. | 1–5 s and 29–31 s |
| The ending is very bad | The camera dives into the maroon Live pill. Its maroon fills the frame and becomes the end card, flat brand maroon, and the icon lands on the beat. Then "Introducing", the name rising letter by letter out from behind the icon, and the tagline, held to the end. | 32–40.5 s |

## Measured

| Check | Result | Target | |
|---|---|---|---|
| Picture | 1920×1080, 1215 frames, 40.5 s; constant 30 fps (every frame step 33.33 ms) | 1920×1080, 30 fps | pass |
| Video codec | H.264 High, level 4.1, yuv420p, tagged BT.709. The master averages 32.6 Mbps and peaks at 34.7 Mbps in any one second (the grain costs bits; level 4.1 allows 62.5). | H.264 High | pass |
| Audio codec | AAC LC, 48 kHz, stereo, 320 kbps setting | AAC 48 kHz | pass |
| Faststart | `moov` before `mdat` in all five videos | faststart | pass |
| Deck file | 12.0 Mbps, 62.6 MB | about 12 Mbps, under 80 MB | pass |
| Loudness, after decoding the AAC | −14.0 LUFS integrated, −1.1 dBTP true peak, loudness range 4.0 LU (master and deck alike; the preview −14.1 LUFS, −1.0 dBTP) | −14 LUFS, true peak ≤ −1 dBTP | pass |
| No-music version | −20.3 LUFS, −4.0 dBTP: the effects at their level in the full mix, so music can be laid under them | a version without music | pass |
| Sync | The decoded sound against the mix it was made from: 0 samples offset, correlation 0.9998. Every cue is generated from the film's own frame numbers (`build/cues.json`). | in sync | pass |
| Whole-frame hits | 3, all on downbeats: the send (frame 150, the camera snaps back as the bar lifts), the Go live tap (750, a 3 % punch) and the icon landing (1050, the cut to the end card). The low end of each hit starts 9–10 ms after its frame, well inside it. | at most 3 | pass |
| The cut before the icon lands | Frames 1047 to 1049.5 are silent: −62 dBFS peak in the mix, −76 dBFS RMS in the master | a breath before the last hit | pass |
| Flashes (WCAG 2.3.1) | At most 1 in any second. Saturated red covers at most 0.006 % of any frame. | at most 3 a second | pass |
| Text contrast | All 20 pairs pass. Lowest: code punctuation and line numbers at 4.7:1. Labels and tags 7.0–8.1:1, interface text 12.4–19.3:1 (the lowest is Go live on its maroon glass), statements 15.6–16.5:1, end card 9.7–13.9:1. | at least 4.5:1 | pass |
| Statement holds | Every statement is legible (every word at least half risen) for longer than its read-twice time of 0.3 s a word + 0.5 s. The shortest are "Diablo builds the entire system." and "Agents, tools, knowledge and infrastructure.", each legible for 2.4 s against 2.0 s; the second now rises only after the first has gone. | at least 0.8 s (brief) | pass |
| End card | Settled until the last frame: "Introducing" 5.0 s, the name 4.4 s, the tagline 3.5 s. The icon is on screen for 5.5 s. | at least 2 s | pass |
| Copy | All 127 strings the film draws (every string `config.ts` exports): none of the banned words, no exclamation marks | the brief's word list | pass |
| Loop | Last frame to first changes by 1.57 grey levels on average; an ordinary frame step inside the loop is 1.56 (median), and the largest is 2.04. | no jump | pass |
| Limiting | The master limiter pulls at most 1.9 dB, at the Go live tap, and at most 1.6 dB anywhere else. The interface sound's own limiter pulls at most 2.7 dB, on the second typing. | clean master | pass, listen at Go live |
| Motion blur | 6540 instants for 1215 frames: 1 where nothing moves, up to 64 in the dive, 45–55 where the code cards turn edge-on. At the measured speed, neighbouring instants are never more than 2 px apart. | smooth smears, no stepped copies | pass, checked at 3× |
| Grain | 2.2 grey levels on the light field and 2.0 on the end card (the frame-to-frame change in a still, empty patch, divided by √2) | fine and even | pass |

## Looked at (by me, on stills)

**Contact sheet**, one frame a second:
- The story reads with the sound off: "One sentence." and the typed request; the send lifts it into a chip; the plan unfolds into the system; agents, tools, knowledge and infrastructure land on straight lines; the code flips; 0/40 to 40/40; Go live; the chat; the change; the dive into the Live pill; the end card.

**Pause test**, 10 frames picked at random with a fixed seed (67, 273, 364, 699, 754, 826, 939, 1010, 1084, 1139):
- Every frame is composed, has one focal point, and its text can be read at full size.
- At 1010 the system is a smear on its way out of frame while the statement and the Live pill stay sharp: that is the dive starting.

**The ending, every frame from 1016 to 1214:**
- The pill grows to the centre and its label fades into the maroon by 1041; the corner tags follow (a faint trace at 1043, gone at 1044), and the maroon covers the frame by 1048.
- The sound cuts at 1047, and 1048–1049 are plain maroon and silent. The icon lands at 1050 and settles within a few frames.
- "Introducing" rises at 1059. From 1066 the icon slides left while the name rises out from behind it, and the tagline follows from 1088. The card then holds, drifting slowly closer, to the last frame.

**The change**, frames 917–954: each piece of glass lifts in turn, from right to left, by 8–12 grey levels in its brightest tenth, and nothing spills outside the glass.

**Motion blur**, at 3× zoom:
- The sentence lifting into its chip (150–167), the code flips turning through edge-on (401–404, 456–458, 476–479, 521–523), the system moving left (550), the dive (1000) and the icon sliding aside (1072–1077) are smooth smears, without stepped copies.
- Still frames stay sharp, and the grain is never blurred.

**Truth labels and the writing bars:**
- "Preview" is on every frame that shows the product, from frame 0 until the Live pill's label has faded into the maroon (1041); "Demo" joins it with the plan (frame 163).
- Neither writing bar has a logo in it.
- The clinic, its conversation and the counts are fictional.

## Fixed during QA

- **Go live overlapped the tests panel** at frame 717. The panel now leaves at 706, before Go live arrives at 716.
- **The "Infrastructure" row label left title-safe** at frame 280, during the push-in. The camera now frames the build so the row labels stay inside.
- **Motion blur.** The first render averaged a fixed 4 instants a frame, and the fastest moves (the send, the dive) showed stepped copies. Each frame now averages as many instants as its measured speed needs.
- **Go live limiting** went from 4.0 dB to 1.9 dB, with the hit as loud as before:
  - the crash, bells and whoomp there are a little quieter;
  - the music dips 3 dB under the hit and is back within half a second, as a sidechain would do;
  - a gentle saturator rounds off the clap's peaks.
- **The idle loop and the poster** were rendered again after the last camera change.
- **The copy check** read quoted text out of `config.ts`, where an apostrophe in a comment could pair with a quote and skip a string. It now evaluates the file and checks every string the film draws.

## Fixed after the independent review

| What the reviewer found | What changed |
|---|---|
| **The code flips glitched**: stepped copies of the card at 401–403, 455–458, 476–478 and 521–523, and the Database card vanished at 477 and 522. Those frames had 1 to 20 instants, the edge-on ones 1 to 6: optical flow loses a card as it turns through edge-on. | The corners of the flipping cards are now computed from the film's own code (`screen-speed.mjs`) and added to the blur schedule. The edge-on frames now take 45–55 instants and their neighbours 28–48, and each turn reads as one smooth smear (6540 instants in all, was 6008). |
| **No "Preview" tag on frames 0–5**, and the tags left at 1016 while the Live pill, an interface element, was still the focus until about 1045 | "Preview" is on from frame 0. The tags now leave from 1035, as the pill's label fades, and are gone at 1044 (a faint trace at 1043), before the maroon reaches their corner. |
| **Two statements shared the line** at 232–240 ("Agents, tools, knowledge the entire system.") | "Agents, tools, knowledge and infrastructure." now rises at 242, after the last word of "Diablo builds the entire system." has gone (240). |
| **The test counter showed two numbers at once** (602: 9/40 over 10/40), because the blur averaged instants on either side of a change | The counter shows whole frames' values only, so every instant of a frame shows the same number. |
| **The Go live ring** (751–753) came out as stepped concentric rings and read as a HUD | Removed, together with the white ring of the change. The tap is the button's press and the 3 % punch. The change is now light passing through the glass from right to left: each piece's sheen grows brighter and reaches further across it, inside the piece only. Once the ring had gone, I made that light stronger so the change still reads: the brightest tenth of each piece rises by about 10 grey levels, where it rose by 6. |
| **The end card had a cream spotlight and a dark vignette**, which read as glow | The end card is flat brand maroon, with only the grain on it. |
| **The second writing bar slid in over the chat**, which was still on screen (866–871) | The chat now leaves with "Your own AI. Live." at 856; a faint trace is left at 864 and it is gone at 865, before the bar comes in at 866. |
| **Frame 0 showed "sentence." half risen**. A deck shows the first frame before it plays. | The hook is settled before frame 0. The camera's push still moves the first frame. |
| Smaller: **the status lights sat exactly where the lines leave the cards**, which echoed the end dots you rejected | They are badges on the icons now, as on an avatar: a round tile for the agents, a square one for the infrastructure. |
| Smaller: **the lines read dusty brown** (1.75 px at 55 % on the light field) | 2 px at 85 %: they read as the brand's maroon. |
| Smaller: **the WhatsApp glyph traced WhatsApp's own logo outline** (a round bubble with a tail) | A plain phone outline, in the tool and in the chat header. The name stays a text label. |

**Kept as is**, against the reviewer's note:
- The soft peach and rose atmosphere behind the build. The reviewer counted it as glow; your brief asks for a warm atmosphere of peach, rose and cream, and it is never behind text at full strength.

## Known, and left as is

- **Interface text after the camera moves left is small.** From 18 s the system is shown at 70 % scale: agent names become 22 px and labels 18 px, below the 28 px guideline for phones.
  - The film is a 16:9 deck opener.
  - The 80 px statements carry the story.
  - Every label is first seen at full size while the system is built.
- **The Go live punch takes the row labels outside title-safe for eight frames.** The 3 % punch at 750 moves "3 agents" and the other row labels to x 65, past title-safe (x 96), for eight frames. Nothing is cut off on a 16:9 screen, and pulling the system right to make room would crowd the panels on the right.
- **Code on screen is illustrative.** It is written in the spirit of what Diablo produces, not copied from a real project, and it sits under the Preview tag.
- **The no-music version is not normalized to −14 LUFS,** on purpose (see above).
- **The master is large** (167 MB) because the grain costs bits. Use the deck file in slides and the preview copy for chat.

## Needs your eyes

1. **Energy.** Watch the master once at full speed, with sound. Does it now feel dynamic enough, without feeling busy?
2. **The connections** (8–12 s, as they draw). They should read as one clean diagram, not as decoration.
3. **The ending** (32–40.5 s). It should read as one move into the pill, with the icon landing on the beat. The end card is now flat maroon: check that the icon tile still stands clear of it on your screens and the projector.
4. **Phone check.** Watch once full screen on a laptop and once on a phone. Is the interface text readable enough for you once the system moves left (18–32 s)?
5. **The glass.** It should read as frosted glass, with grid lines bending at the edges, not as grey boxes. Check on your own screens and on the projector if you have one. At 30.5–32 s the change passes through it as light, from right to left: it should be visible, and never look like a glow.
6. **The tags.** Say which features are live and which numbers are real; the Preview and Demo tags come off wherever they no longer apply.
7. **The deck file in your slides.** Play `diablo-intro-deck.mp4` inside Keynote, PowerPoint or Google Slides: it should play smoothly, and the maroon should match your brand.

## Needs your ears

1. **The groove:** 120 BPM house in F major. It should feel warm and minimal under the interface sounds, never busy.
2. **The three hits** (the send, Go live, the icon): one family, weighty, not boomy on laptop speakers.
3. **Go live:** the music dips for half a second under the hit. It should feel like a push, not a pump.
4. **The cut before the icon:** a tenth of a second of silence. It should feel like a held breath, not a dropout.
5. **Typing:** quick typing, not a buzz. The film types 30 characters a second, so every other key is softer.
6. **Balance:** the interface sound against the music, on headphones and on laptop speakers.
