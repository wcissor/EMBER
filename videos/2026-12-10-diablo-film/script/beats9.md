# v9 — beat sheet (49 s, 1920 × 1080, 30 fps)

Status: built. The film is `Diablo9-<lang>` (`remotion/src/v9/Film9.tsx`), its timeline `TL` in
`remotion/src/v9/config.ts`; the frames below are that timeline's.

v9 is the combined version the owner asked for: our story, our words and our brand, told in the film language of the
reference film the owner sent on 11 December (a 16:9 product launch film, studied frame by frame: see "The reference
film's language" below). Nothing of the reference is used: no frames, words, names, interface, music or sound. What
is taken is the way it is made.

## The owner's choices (11 December)

The owner asked for the best version, combined with ours, and left the open questions to us:

- **Format: 16:9, 1920 × 1080**, like the reference. The desktop browser also gets its real proportions.
- **Sound: music and interface sound, no voice.** The reference has no voice either.
- **Instagram and WhatsApp stay in the real dark browser window; Birbank and Wolt are on a real-looking phone** (a
  black bezel and a status bar), not a glass frame.
- **Wolt's button is Wolt's own blue** with a large bold white label: the real app's look, and it passes the contrast
  rule for large text (3.0:1).
- **Money is in manat in both languages**: Birbank and Wolt place the story in Baku. English writes "₼25".

## The reference film's language (measured)

- **One flat field**, a light mid-tone (luminance about 0.53, so white interface reads at about 1.8:1 against it), no
  gradient, no light, no texture. Everything else is white interface and black type.
- **Large interface, cropped.** The phone is about 44 % of the frame's width, so it is always cropped top or bottom;
  the camera moves along the conversation. Text in it is about 3.3 % of the frame's height.
- **Short statements in a serif**, about 10.5 % of the frame's height (one or two lines, two to four words a line).
  Each word fades and sharpens in, a quarter of a second after the one before; a statement holds about 4.5 s with a
  device beside it. **Statements and devices alternate sides.**
- **Interface that is alive:** typing dots before every answer, reactions that pop onto bubbles, numbers that count up,
  new bubbles pushing the conversation up, a notification growing out of an app icon, a device rising with motion blur.
- **Transitions are moves, not cuts:** one hard cut in the first minute. A bubble stays put while the phone forms
  around it; a word in a statement gives its place to a bubble.
- **Pacing:** a quiet opening (5 s), the name and a tagline (4.5 s), then sections of 4–10 s.
- **Sound:** a quiet start with a few soft interface sounds, then a warm groove at about 118 BPM from the name on
  (a 16th-note pulse, round bass, soft highs), steady (2.5 LU range), with short breaths between sections. No voice.

## Our version: the look

- **Field:** one flat warm mid-tone from the Diablo palette (a sand-rose, luminance about 0.55: maroon type on it
  reads at about 8.6:1, white interface at about 1.7:1). A very faint grain only, so it does not band.
- **Type:** Newsreader for the statements (maroon, about 108 px), Geist inside the apps, Geist Mono for the clock.
- **Devices:** the real dark browser window (`browser.tsx`) and a real-looking phone: black bezel, rounded corners,
  status bar, home indicator, no logo. Both are drawn large and the camera drifts slowly on them.
- **Diablo's own interface:** the bar with its maroon send button, the person's bubbles in maroon with cream type (a
  soft pink would read at about 1.2:1 against the field), Diablo's in white, its cards. The bar never carries a logo.

## Beats

Frames at 30 fps; 120 BPM (a beat is 15 frames, a bar 60).

| Scene | Frames | What happens | Words (EN / AZ) |
|---|---|---|---|
| O | 0–180 | The bull's maroon tile appears on the field and becomes the bar's send button as the bar grows out of it. The ask types in the bar and is sent: its words rise out of the bar into the person's bubble and the bar steps down; three dots, then Diablo answers. | "While I sleep, run my Instagram shop." · "On it. Sleep well." / "Mən yatanda Instagram mağazamı idarə et." · "Oldu. Rahat yat." |
| T | 180–300 | The bubbles go. The bull draws itself in, the wordmark writes in beside it under a small pill, then the tagline. The music comes in. | "Introducing" · "Your AI chief of staff." / "Təqdim edirik" · "Sənin AI sağ əlin." |
| N | 300–576 | Statement on the left. The browser rises in on the right on the shop's Instagram inbox; Diablo's cursor answers three messages, each faster. A clock under the statement runs through the night to 07:30 while two more are answered and the ages count up. | "It answers / while you sleep" / "Sən yatanda / cavab verir" |
| M | 576–990 | Diablo's morning card lands on the left; the statement builds on the right. A fingertip taps the refund; the statement goes, the card opens on its three steps and moves over as the phone rises on the right: the refund in Birbank, the message to the customer on Instagram, the courier in Wolt. Each step checks off as its app finishes. | "It asks / before money moves" / "Pulu köçürməzdən / əvvəl soruşur" |
| P | 990–1300 | The bar comes back; the second ask types and is sent; Diablo answers with the reminder's card. The statement builds on the left; on the right, the browser on WhatsApp at 20:00: the reminder goes to Mom, she types, answers, and a heart lands on Diablo's message. | "Remind Mom about her pills." · "It remembers / Mom's pills" / "Anama dərmanlarını xatırlat." · "Ananın / dərmanlarını / da unutmur" |
| E | 1300–1470 | The bar alone; it gathers into its button, the button becomes the bull, and the lockup holds: wordmark, tagline, the button, the plans. | "Get Diablo" · "Personal and business plans" / as v8 |

## Sound

Synthesised in code (`scripts/audio/make_audio9.py`: no samples, no voice), placed on the film's own cues
(`remotion/scripts/cues9.mjs` reads them from the same code the picture runs). 120 BPM in F major, a chord a bar.

- O: a soft, dark V chord under the opening, the ask waiting for its answer; over it the interface sound: the tile,
  the bar growing, key ticks under the typing, the send, the dots, Diablo's answer. A reversed swell draws in the name.
- T: the groove comes in on the first downbeat as the button becomes the tile (frame 180): a soft kick, a 16th-note
  pulse, a round bass, a warm chord; a bell as the bull draws itself, another as the wordmark writes in, a third for
  the line.
- N: claps, offbeat bass and glass keys join for the inbox; Diablo's clicks and typing where they land, each answer
  sent with a soft blip on a chord tone. At night the kick is muffled and the chord darkens; the clock ticks its hours
  on the music's eighths (the picture's hours sit on them: frames 450–503), and the chord opens with the dawn.
- M: a breath (no pulse) as the morning card lands with its chime; the question waits on V over a light shaker, a
  beat of snare and a reversed cymbal; the tap answers on I (frame 660) and the work drops in. Taps on the phone,
  typing, each app's own confirmation, and a bell for each step done, higher each time.
- P: a rest while the phone goes and the second ask is typed; the groove back under the reminder's card; softer in
  the evening while the reminder goes and Mom types; her answer and the heart on I.
- E: a breath and a riser; the end chord (F with an added ninth) on the bull, the name's bells again, ringing out.
- No whole-frame hits: the strongest moments are the music's entry under the name and the tap.
- Master −14 LUFS integrated, true peak −1.8 dBTP before encoding (−1 dBTP after); the music sits 2 dB under the
  interface sound and dips 3 dB more under each cue. A version without music too, the interface sound at its level
  in the mix.
