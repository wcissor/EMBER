# Independent review and what changed

Someone who hadn't made the reel reviewed the first finished cut (39.3 s) frame by frame, against the brief and the
rules in `README.md`. Below: each finding and what changed. Every change was checked on full-size stills before the
final render, and the measured checks in `report.md` were run again on the new files.

| severity | finding (old cut) | change |
|---|---|---|
| must-fix | At the balustrade (A 0:11.5–0:13.8 and 0:14.9) the newspaper passed through mum's head | The paper is placed from a point 10 cm in front of her sunglasses and tilts with her head, so it stays in front of her face in every frame |
| should-fix | The CV card came in before its line, and its grey text was faint | It comes out of his bag on «trash,», and the volunteer entry lands as «No experience yet» is struck out. That grey is now #5B6275 (6.1:1 on white) and doesn't fade |
| should-fix | The «Search: Baku» bar on the job ads was faint | #5B6275 on #F0F1F4, 5.4:1 |
| should-fix | Captions on faces: «Nothing?» on mum's chin, «Anything for mums?» across the son's mouth | «Nothing?»: the camera rises with her face, so the caption sits on the paper under her chin. «Anything for mums?»: the caption leaves before he turns, so his grin has no text on it |
| should-fix | Hook A: the son was hidden behind mum's head as he slipped out | New framing: mum on the left, and the son clearly crosses the doorway as the door shuts on «vanishes». He's gone only once it has closed |
| should-fix | Hook C: mum's fist rested on her chin instead of pointing | Her arm reaches out and she points past the camera |
| should-fix | The catalog stopped half-way through a card, and the Environment green was 4.47:1 | It scrolls to three whole cards. The green is #147A3A (4.8:1 on its tint; the site's own is #15803D) |
| should-fix | The other volunteers showed only in the wide shots, so his close shots looked like one boy on his own | Two volunteers work behind him (one with a bag, one in gloves) in his close shots too |
| should-fix | He sneaked out in shoes | He's in socks while he sneaks out (hooks A and B and the hallway shot); in hook A he carries his shoes |
| nit | The end card was a lighter blue | Navy #0B1530, the site's own ink colour, with the logo on it |
| nit | The newspaper's masthead read like a real paper's title | It says «NEWS», a plain word |
| nit | A dark band at the top of the hallway wall, and a seam in the wallpaper | The walls are taller, and the wallpaper pattern runs on across the pieces around the door |

## Also changed

- **Two more captions off mum's chin.** The last check of the finished file found the same problem as «Nothing?» in
  «How much do they pay you?» and «Where did you even find this?»: the caption covered her chin below the mouth. In
  both shots the camera now sits a little further back and aims lower, so the caption sits on the paper under her
  chin, and the sunglasses she pushes up stay in frame.
- **Props stay in hand.** He keeps the bottle he picked up through «spotted» and the pay lines. His phone is already
  in his hand in the CV shot, before he shows the catalog, and still there in the last shot. In the last shot mum
  holds her own phone, with the paper down on the rail.
- **Time to read.** The CV, the catalog and the last shot got more room: the «not trash» beat is 30 frames longer, the
  VolunTrack beat 16 and the last beat 8. Captions hold 16 frames after each line (was 10). The reel is now 41.1 s
  (hook C 41.0 s). The voices are the same takes, placed again with `scripts/build_timeline.py --replace`.

## Kept as it was

- **Caption length.** Captions show 1–3 words at a time and follow the voice word by word. Against the rule for
  static text (0.3 s per word plus 0.5 s), 22 of the 34 caption chunks in A are shorter than that; longer one-line
  chunks only brought it to 21. That rule is for cards and statements that stand still. Captions that follow speech
  are read along with it, so the house style stays.
- **Tool names in the docs.** `README.md` and `licenses/` name the open-source voice and transcription models: they
  are the licence records, and none of them is a voice service the reel was made with.

## Second round: notes on the delivered cut

Two notes came back on the delivered cut. Both are fixed in this version.

- **Mum's voice changed from line to line.** Her lines had been made with three different rhythm references (an
  American and a British Kokoro voice, and her own Azerbaijani clip), so her accent and pitch moved between lines.
  «Where's your kid on Saturday mornings?», «So last Saturday, I followed him.» and «Then he started picking up
  trash.» sat 2.7–3.6 semitones above the hook line. Now all ten of her lines use the hook's setting: her timbre, with
  af_jessica steering the rhythm. Six lines (hC, m2, m3, m4, m5, m7) were voiced again, seven takes each. The kept
  take is the one closest to the hook in pitch and voice, with every word heard. Apart from her surprised «Nothing?»,
  her lines now sit within 2 semitones of each other; before, they spread over 4.2.
- **The son's mouth hardly moved.** On the beach his lip sync read the film's frame number instead of the shot's own,
  so his mouth stayed shut through all five beach lines. Only the whispered hook B worked. His lip sync now reads the
  shot's frame. He is also seen saying the first words of his three long lines before each phone card opens: the job
  board opens on «open», the CV on «Mum.», the catalog on «Free». The red «Experience required» tags, the new CV entry
  and the three catalog roles stay on screen as long as before.

The new takes change the timing a little: the reel is 41.2 s (hook C 41.1 s).
