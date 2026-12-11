# v6 — beat sheet (42 s, 1080 × 1080, 30 fps)

The v6 film is the v4 film's look (light page, white cards, maroon type, short maroon field moments, Newsreader and
Geist Mono, grain) cut down to the core story, in the reference film's format: no captions and no voice. The picture
tells the story in one continuous camera with morphs. One short word at the lower left names each step. Tests are rows
with a check each, on a vertical line that ends in a ring: no counters, no numbers, no version labels.

Frames are the film's own (`remotion/src/v6/config.ts`, `TL`). Music: 120 BPM, a beat every 15 frames, a bar every 60.
The three whole-frame hits are 630, 960 and 1110.

| Frames | Scene | What happens | Step word | Sound |
|---|---|---|---|---|
| 0–75 | A Open | The bull sharpens on the deep field; the name types in | | A bell; the name sparkles |
| 75–177 | B, C Parts | Hard cut: the square (the infrastructure) lands; three discs (agents, tools, knowledge) circle it slowly enough to read; the camera flies through it into the page | | A low knock; three blips; a long whoosh |
| 177–221 | D Sentence | The demo sentence starts to type, large, from a fixed left edge | Describe | Keys |
| 221–295 | E Bar | It drops into the prompt bar and finishes; the whole sentence holds about a second; send | Describe | Keys; press and whoomp; one empty beat |
| 295–360 | F Plan | The button opens into the plan: three agents and the infrastructure | Plan | The groove drops in; a tock per row |
| 360–456 | G, H Agents, Tools | A patient's message runs through the front desk to three agents; Booking's two tools land; the tree fades before the camera moves on | Build | Blips; soft places |
| 456–560 | I Tests | The camera settles, then four tests are checked in turn on a still vertical line; the end ring: "All tests pass" | Test | A rising tock per check; two bells |
| 560–630 | J Channels | The tests clear; the line runs into four channels; WhatsApp is chosen; the camera dives into its tile | Go live | Pops; a click; a roll and a riser into silence |
| 630–720 | K Chat | Hit 1: the maroon field. A patient books Friday 10:30 on WhatsApp | Go live | Boom; the chat's breakdown |
| 720–780 | L Topics | The chat gathers into the first of five topic circles; "Saturday visits" is ringed and held while the others dim | Learn | Pops, low to high; a bell |
| 780–894 | M Change | The ringed topic becomes the insight card ("Patients want Saturday visits"); Change it: the change is typed and sent | Learn, then Improve | Paper; keys; press and smaller whoomp; one empty beat |
| 894–960 | N Tests again | The button becomes the first dot; the four tests pass again; the new one ("Offers Saturday visits") lifts its New tag and runs its own check; the end dot grows into the field | Improve | The groove drops in again; tocks a step higher; bells; a riser |
| 960–1020 | O Saturday | Hit 2: the field. "Are you open on Saturday?" "Yes, from 9 to 13. Shall I book you in?", readable for about 1.5 s | Improve | A tenth of a second of silence, then the whoomp; the lift (B♭) |
| 1020–1110 | P Your turn | The chat card becomes an empty prompt bar; the page opens out of it like a card; "What will you build?" with a waiting caret; the bar gathers into its filled button, which grows to the centre | | The groove stops; a heartbeat; a soft whoomp; a roll and a riser into silence |
| 1110–1155 | Q Mark | Hit 3: the bull, hard cut; it settles into the lockup; the name appears behind a soft edge | | Boom; F major 9 |
| 1155–1260 | R End card | "Your own AI agents and infrastructure, built from one sentence." Build yours | | Bells C–F–A over the end chord |

## Words on screen

Every string is in `remotion/src/v6/copy.ts`, in English and in Azerbaijani. A native speaker should check the
Azerbaijani before it is published.

- The truth tag stays on from frame 78 to the press at 1080: "Preview · Demo data". The clinic, the people and the
  values are made up.
- The demo sentence is the brief's: "Build our clinic's support: answer on WhatsApp, book visits, pass hard cases to a
  person."
- The tagline is the brief's: "Your own AI agents and infrastructure, built from one sentence."
- None of the brief's banned words appear, and there are no exclamation marks.

## What changed from v4

- No captions and no voice; the step word is the only explanation.
- The tests are four rows with checks, not a counter. No numbers, no version labels, no replay dots.
- Left out: the replayed versions, the infrastructure cards, the files and the folder. The film ends on the change
  being tested and the patient getting the Saturday answer, then your turn.
- 42 s instead of 60 s.

## What changed in v6.1 (after an independent review)

- The typed sentence grows from a fixed left edge and changes only on whole frames, so no letters double under the
  motion blur.
- No blur filter on text or cards, except the bull's opening focus and the step word's entrance. The motion blur
  alone carries the movement.
- The code card is gone. The parts circle slowly enough to read, and the sentence starts 1.5 s earlier.
- The test list holds still while it is checked. The tree, the tools and the rows fade before the camera passes them,
  so nothing crowds the tag.
- The Learn turn: "Saturday visits" holds in its ring while the other topics dim, and its circle fades before it
  becomes the chip.
- The new test runs its own check, and its New tag lifts as it starts.
- The Saturday reply is readable for about 1.5 s (it was 0.75 s).
- The plan card has no header line; the infrastructure chip is outlined.
- The chat's channel label is 24 px.
- At your turn the button fills as the bar gathers into it, so it never sends an empty bar. The name appears behind a
  soft edge, never as a sliced letter.
- Sound: the code card's sounds are gone; hit 2 lands on a tenth of a second of silence, like the other two
  hits; the last press has no click.
