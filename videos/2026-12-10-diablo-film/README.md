# Diablo — the square film

A 60 s film for Diablo, 1080 × 1080 at 30 fps with motion blur. It is text-led, with music and interface sound.

One sentence ("Build our clinic's support: answer on WhatsApp, book visits, pass hard cases to a person.") becomes a
whole system on screen:

- a plan
- three agents
- their tools
- 40 replayed tests
- the channels
- a live WhatsApp conversation

Then the logs show what patients ask for, and one more sentence changes the system. The change is tested again and
goes live with the old version saved. Under it all are the infrastructure and the files you own. It ends on the bull
and "Your own AI agents and infrastructure, built from one sentence."

The film follows the reference film the person supplied: its structure, pacing, sizes and motion. That is one
continuous camera, small interface cards on a light page, and short moments on a colour field.

Everything else is Diablo's own: the colours, the type, the mark, the words, the demo system and the sound. None of
the reference's footage, frames, names, logo, words, interface, music or typeface is used. Nor are its gradient orbs,
wireframe globe or badges. The reference itself is not in this repository. `reference/style.md` says what was
measured and how it was used.

| Path | What is in it |
|---|---|
| `script/beats.md` | The beat sheet: each scene against the reference's beat, the words on screen and the captions (the same lines are the voice-over script) |
| `remotion/` | The film in Remotion and TypeScript. Every frame is drawn in code (`src/film`). See the second table. |
| `scripts/audio/make_audio.py` | The score and the interface sound, synthesized in code from the picture's cues and mixed to −14 LUFS |
| `scripts/motion_blur.py` | Measures the motion of a quick render and writes the motion-blur schedule (`src/film/shutter.ts`) |
| `scripts/assemble.sh` | Joins the scenes, adds the sound and writes the deliverables in `out/` (not in git) |
| `scripts/qa.py` | Measures the finished files and writes `qa/measurements.md` and the QA images |
| `qa/report.md` | The QA report: what was measured, what the independent review found and what was fixed |
| `reference/` | The design system (`style.md`) and the values measured from the reference (`tokens.json`) |
| `licenses/` | The fonts' licences (SIL OFL). Everything else is made in code. |

The code in `remotion/src/film`:

| File | What it holds |
|---|---|
| `config.ts` | The words, the demo system and the timeline |
| `theme.ts` | Colour and type |
| `motion.ts` | Easing |
| `geom.ts` | Shared positions |
| `open.tsx` | Scenes A–C |
| `prompt.tsx` | Scenes D–F |
| `build.tsx` | Scenes G–J |
| `chat.tsx` | Scene K |
| `logs.tsx` | Scenes L–N |
| `ship.tsx` | Scenes O–Q |
| `end.tsx` | Scenes R–W |
| `later.tsx` | Puts scenes K–W in order |
| `ui.tsx` | Shared pieces: the captions, the truth tag, cards, chips, pills, the caret, typed text and the camera |
| `Glyph.tsx` | The glyphs drawn for the film; integrations are text labels with these, never third-party logos |
| `Mark.tsx` | The bull, traced from Diablo's icon |
| `Grain.tsx` | The grain, a new pattern every frame |
| `fonts.ts` | Loads Newsreader and Geist Mono from `public/fonts`, so rendering needs no network |
| `metrics.ts` | Newsreader's letter widths, so text is laid out from the frame number alone (written by `scripts/metrics.py`) |
| `shutter.ts` | The motion-blur schedule (written by `scripts/motion_blur.py`) |
| `Film.tsx` | Puts the scenes together with the captions, the truth tag and the grain |

## Rebuild

You need:

- Node 18 or later
- Python 3 with NumPy, SciPy, Pillow and OpenCV (`opencv-python`)
- FFmpeg with libx264 and the `zscale` filter (the scenes are encoded by the system ffmpeg)

Run these from this folder:

```bash
(cd remotion && npm install)
(cd remotion && node scripts/cues.mjs)        # the cue frames for the sound (build/cues.json)
python3 scripts/audio/make_audio.py           # mix.wav and nomusic.wav (about a minute; not while a render runs)
(cd remotion && node scripts/render.mjs)      # the 23 scenes A–W with motion blur, and the poster
bash scripts/assemble.sh                      # out/*.mp4
python3 scripts/qa.py                         # qa/measurements.md and the QA images
```

To change one scene, render only that scene and then assemble again:

```bash
(cd remotion && node scripts/render.mjs K)
bash scripts/assemble.sh
```

- Re-run the sound only if the timeline in `config.ts` changed.
- `--nomb` renders without motion blur, for quick checks.
- `node scripts/stills.mjs 630 700` renders single frames to `qa/stills/`.

### Motion blur

Each frame averages as many instants as its speed needs, so that they sit at most 2 px apart along the fastest motion
on screen: 1 when nothing moves, 37 at most in the dive, and the limit of 64 where the code card grows out of its pill
(about 255 px a frame); 8,892 in all. Fast moves therefore smear instead of stepping. On the two hard cuts (frames 75
and 1680) the shutter opens at the cut, so no frame mixes the two shots. `render.mjs` renders the instants and
`remotion/scripts/mix-frames.py` averages them.

If you change any motion, measure it again before the final render:

```bash
(cd remotion && node scripts/render.mjs scenes --nomb)   # a quick render to measure (a few minutes)
python3 scripts/motion_blur.py                         # optical flow → src/film/shutter.ts
```

### Memory

`render.mjs` renders in chunks, each in a fresh browser, because Chrome's memory grows with every frame it renders.
Rendering and the sound script each need several GB, so run them one after the other.

## Deliverables (`out/`)

| File | What it is |
|---|---|
| `diablo-film-1080.mp4` | The master: H.264 High, AAC 320 kbps 48 kHz, −14 LUFS |
| `diablo-film-nomusic.mp4` | The same picture with the interface sound only, at its level in the full mix (to lay other music under) |
| `diablo-film-preview.mp4` | A light copy (about 5 Mbps) for sharing in chat |
| `poster.png` | A 1080 × 1080 still of the end card |

## Truth

The tag "Preview · Demo data" at top right covers two things:

- The interface is drawn for the film. It is a preview.
- Every count, chart and conversation is demo data about a fictional clinic.

Its strings are `TEXT.preview` and `TEXT.demo` in `config.ts`. Change them once it is confirmed what is live and
which numbers are real.

The code on the card in scene B is written in the spirit of Diablo's agents, not copied from its product.

Channels are text labels with glyphs drawn for this film. There are no third-party logos.

## Voice

The captions carry the script, so the film works without sound. A narrated version would use the same lines
(`CAPTIONS` in `config.ts`). It needs a voice and the go-ahead for its cost.

## v6: the short cut (42 s, English and Azerbaijani)

The v6 film keeps this film's look and cuts it down to the core story, in the reference film's format: no captions
and no voice. The picture tells the story in one continuous camera with morphs. One short word at the lower left
(Describe, Plan, Build, Test, Go live, Learn, Improve) names each step. The tests are rows that each get a check, on a
vertical line that ends in a ring: no counters, no numbers, no version labels. After the logs, one sentence changes
the system. The tests run again with a new one ("Offers Saturday visits"), and the patient asks about Saturday in the
same chat and gets a yes. Then the bar is yours: "What will you build?", the bull and the tagline.
`script/beats6.md` has the beat sheet. v6.1 fixes what an independent review found in v6 (doubled letters while
typing, blur on text, a test list that moved while it was checked, a Learn turn too fast to read, a Saturday reply
on screen for under a second); the list is at the end of the beat sheet.

The same picture is made in two languages. Every word on screen is in `remotion/src/v6/copy.ts`. A native speaker
should check the Azerbaijani before it is published.

| Path | What is in it |
|---|---|
| `script/beats6.md` | The beat sheet, frame by frame, with the step words and the sound |
| `remotion/src/v6/` | The film (`Film6.tsx`): `config.ts` (timeline and layout), `copy.ts` (the words, en and az), `open.tsx` (A–C), `prompt.tsx` (D–F), `build.tsx` (G–J), `chat.tsx` (K, O), `logs.tsx` (L, M), `retest.tsx` (N), `end.tsx` (P–R), `ui.tsx` (shared pieces), `shutter.ts` (its motion-blur schedule). The theme, easing, glyphs, mark and grain are v4's (`src/film`); the fonts load with Latin Extended for Azerbaijani (`src/v5/fonts.ts`). |
| `remotion/scripts/cues6.mjs` | Writes the cue frames for the sound (`build/cues6.<lang>.json`) |
| `scripts/audio/make_audio6.py` | The v6 score and interface sound: v4's instruments and mastering, a new chord plan and the cues of the v6 timeline |
| `scripts/assemble6.sh` | Joins the scenes and adds the sound, per language |
| `scripts/qa6.py` | Measures the finished files, per language (`qa/measurements6-<lang>.md`) |
| `qa/report6.md` | The v6 QA report |

Compositions: `Diablo6-en` and `Diablo6-az` (30 fps), `Diablo6MB-en` and `Diablo6MB-az` (the instants of the motion
blur). Rebuild, from this folder, for each language (`en` shown):

```bash
(cd remotion && node scripts/cues6.mjs)                                   # build/cues6.en.json and cues6.az.json
python3 scripts/audio/make_audio6.py en                                   # build/audio6/en (not while a render runs)
(cd remotion && node scripts/render.mjs --film=v6 --lang=en)              # the 18 scenes A–R with motion blur
bash scripts/assemble6.sh en                                              # out/diablo-v6-en-*.mp4
python3 scripts/qa6.py en                                                 # qa/measurements6-en.md
```

If the motion changes, measure it again before the final renders (the English render is measured and both languages
use the schedule):

```bash
(cd remotion && node scripts/render.mjs --film=v6 --lang=en --nomb)
python3 scripts/motion_blur.py --film=v6                                  # → remotion/src/v6/shutter.ts
```

Deliverables, for each language: `out/diablo-v6-<lang>-1080.mp4` (the master), `-nomusic.mp4` (the interface sound
only) and `-preview.mp4` (a light copy for chat).

## v7: one interface, a chief of staff (33 s, English and Azerbaijani)

The v7 film shows Diablo as a chief of staff in one simple interface: a single conversation and one input bar, with no
feature names, no labels and no charts. It follows one person's day. Before bed they ask Diablo to run their Instagram
shop; Diablo builds them a team of agents (Replies, Orders, Deliveries) right in the conversation, and the team works
through the night on a running clock. At 07:30 Diablo messages them first: nine new orders, and a customer wants a
refund. One tap on "Refund $25" settles it, and the team carries it out step by step. A second ask, "Remind Mom about
her pills.", builds a new agent in three plain lines; that evening Mom answers, "Took them. Love you." The camera pulls
back to the whole day in one conversation, the new agent joins the team, the camera moves in on the team, and the bar
waits: "What's next?". Then the
bull, "Your AI chief of staff.", Get Diablo and Personal and business plans. The person never manages an agent: they
ask, and Diablo builds, runs and checks the team, and brings anything that spends money as a one-tap yes.
`script/beats7.md` has the beat sheet.

The Azerbaijani version is set in Azerbaijan rather than translated (amounts in manat, Aysel as the customer, a
courier for the pickup, Mom answering "İçdim, balam.") and has its own line, "Sənin AI sağ əlin." Every word on screen
is in `remotion/src/v7/copy.ts`. Before publishing, a native speaker should check the Azerbaijani, and the owner should
confirm the end card's claims (personal and business plans, Azerbaijani support), what the film shows Diablo doing, and
naming Instagram.

| Path | What is in it |
|---|---|
| `script/beats7.md` | The beat sheet, frame by frame, with the sound and the Azerbaijani scenes |
| `remotion/src/v7/` | The film (`Film7.tsx`): `config.ts` (timeline and layout), `copy.ts` (the words, en and az), `thread.tsx` (the conversation, the team, its cards and the camera: A–C, E–I), `ping.tsx` (D, the message on the maroon field), `end.tsx` (J), `glyphs.tsx` (its own icons), `shutter.ts` (its motion-blur schedule). The theme, easing, mark and grain are v4's (`src/film`); a few pieces are v6's (`src/v6/ui.tsx`) |
| `remotion/scripts/cues7.mjs` | Writes the cue frames for the sound (`build/cues7.<lang>.json`) |
| `scripts/audio/make_audio7.py` | The v7 score and interface sound: v6's instruments and mastering, a new chord plan and the cues of the v7 timeline |
| `scripts/assemble7.sh` | Joins the scenes and adds the sound, per language |
| `scripts/qa7.py` | Measures the finished files, per language (`qa/measurements7-<lang>.md`) |
| `qa/report7.md` | The v7 QA report |

Compositions: `Diablo7-en` and `Diablo7-az` (30 fps), `Diablo7MB-en` and `Diablo7MB-az` (the instants of the motion
blur). Rebuild, from this folder, for each language (`en` shown):

```bash
(cd remotion && node scripts/cues7.mjs)                                   # build/cues7.en.json and cues7.az.json
python3 scripts/audio/make_audio7.py en                                   # build/audio7/en (not while a render runs)
(cd remotion && node scripts/render.mjs --film=v7 --lang=en)              # the 10 scenes A–J with motion blur
bash scripts/assemble7.sh en                                              # out/diablo-v7-en-*.mp4
python3 scripts/qa7.py en                                                 # qa/measurements7-en.md
```

If the motion changes, measure it again before the final renders (the English render is measured and both languages
use the schedule; each frame also gets at least the instants its fastest move needs, worked out from the film's own
code by `cues7.mjs` into `build/cues7.en.json`):

```bash
(cd remotion && node scripts/render.mjs --film=v7 --lang=en --nomb)
python3 scripts/motion_blur.py --film=v7                                  # → remotion/src/v7/shutter.ts
```

The current schedule puts instants at most 1 px apart in the scenes rendered after the independent review (A, B, D, E,
F, H, I) and keeps C, G and J at the 2 px they were rendered with:
`python3 scripts/motion_blur.py --film=v7 --reuse-flow --gap=1 --keep=C,G,J`.

Deliverables, for each language: `out/diablo-v7-<lang>-1080.mp4` (the master), `-nomusic.mp4` (the interface sound
only) and `-preview.mp4` (a light copy for chat). The two masters are committed on this branch so they can be
fetched elsewhere; the other files in `out/` stay out of git.

## v8: Diablo at work in the apps (41 s, English and Azerbaijani)

v8 keeps the v7 story but shows Diablo working inside the apps: a liquid-glass window opens out of the conversation,
and Diablo's own cursor works through the app fast. It opens on its name, as a product's launch film does:
"Introducing" over the bull and the wordmark, held, then lifting away as the conversation's bar comes up. Before bed the person asks Diablo to run their Instagram shop; the
shop's inbox opens out of the ask and the cursor answers the evening's messages, faster each time, then two more
through the night while a clock runs to 07:30. Diablo messages first, as a glass card: nine new orders, and Maya wants
a refund. One tap, and each of its three steps is done in its app: the bank sends the $25, Instagram tells Maya, Wolt
books the pickup. A second ask sets up a reminder for Mom; at 20:00 it goes out in WhatsApp and Mom answers. The camera
pulls back on every window the day used, around the one bar, and the bar becomes the bull: "Your AI chief of staff.",
Get Diablo, Personal and business plans.

The look is softer than v7: soft light on the cream page, glass for the bar, the bubbles and the windows, and maroon
only as an accent. The apps on the computer (Instagram, WhatsApp) sit in browser windows as on a Mac, named only by
their address; the phone apps (the bank, Wolt, Instagram's chat) sit in a phone-shaped window. The apps are drawn in code to match their real layout, as public tutorial videos show it, with
made-up people and amounts; no screenshots of real apps are used and no app logos are drawn. `script/beats8.md` has the
beat sheet, how each app is drawn and the open choices (among them Meta's rules on showing Instagram's interface,
Wolt's button colour, dollars or manat in English, and a native speaker's check of the Azerbaijani).

| `remotion/src/v8/Film8.tsx` | The film, O and A–I: the opening, where the windows are, the camera, the pull back, and the motion-blur timing (`Diablo8-<lang>`, `Diablo8MB-<lang>`) |
| `remotion/src/v8/config.ts` | The timeline (`TL`) and the layout; the sound reads the same frames |
| `remotion/src/v8/convo.tsx` | The conversation: the ask typing large and dropping into the glass bar, the bubbles, the night's clock, the tap, the agent card folding into its chip, the bar becoming the bull |
| `remotion/src/v8/chip.tsx` | The agent's chip, out of which WhatsApp opens at 20:00 |
| `remotion/src/v8/backdrop.tsx` | The page's soft light, drifting slowly (`Film8.tsx` lays the night's dusk and the evening's warmth over it) |
| `remotion/src/v8/end8.tsx` | Scene I, the lockup, on v8's light |
| `remotion/src/v8/intro8.tsx` | Scene O, the opening: "Introducing" over the end card's lockup, held, then lifting away as the bar comes up |
| `remotion/src/v8/shutter.ts` | The motion-blur schedule, written by `scripts/motion_blur.py` |
| `remotion/src/v8/glass.tsx` | The glass pane (adapted from the first version's glass) and the glass browser window, as on a Mac: the window buttons, the sidebar, back and forward, the address field, share, new tab and the tabs |
| `remotion/src/v8/cursor.tsx` | Diablo's cursor: its arrow, its name tag, its fast arced moves and its clicks |
| `remotion/src/v8/phone.tsx` | The phone-shaped glass window for the phone apps, with its status bar and home indicator |
| `remotion/src/v8/card8.tsx` | Diablo's morning message as a glass card, and its steps (spinner, then check) once the refund is tapped |
| `remotion/src/v8/apps/inbox.tsx` | The shop's inbox, drawn in Instagram's desktop layout: the icon rail, the conversations, the open chat, the message field |
| `remotion/src/v8/apps/igphone.tsx` | Instagram's chat with the customer on the phone, for the refund's second step |
| `remotion/src/v8/apps/birbank.tsx` | The bank app on the phone: home, transfer by number, the receipt |
| `remotion/src/v8/apps/wolt.tsx` | The courier app on the phone: sending a package, its tracking |
| `remotion/src/v8/apps/map.tsx` | The city map the courier app shows, drawn for the film |
| `remotion/src/v8/apps/whatsapp.tsx` | The messaging app as WhatsApp Web in the browser, in the layout its desktop app shares: the rail, the chats, the chat with Mom, the message bar |
| `remotion/src/v8/apps/money.tsx` | The manat sign, drawn (Geist has none) |
| `remotion/src/v8/apps/icons.tsx` | The line icons the drawn apps use, drawn for the film |
| `remotion/src/v8/apps/avatars.tsx` | Drawn profile pictures for the made-up people (no photos or faces) |
| `remotion/src/v8/copy8.ts` | The words in the apps, in English and Azerbaijani (made-up customers, night-time messages) |
| `remotion/src/v8/fonts8.ts` | Geist for the apps' text (400, 600, 700, 800), on top of the film's Newsreader and Geist Mono |
| `remotion/src/v8/Frame8.tsx` | The `Diablo8Frame-<lang>` styleframe: the "run my Instagram shop" moment, 5 s |
| `remotion/src/v8/Phone8.tsx` | The `Diablo8Bank-<lang>` and `Diablo8Wolt-<lang>` styleframes: the refund and the pickup, 4 s each |
| `remotion/src/v8/Mom8.tsx` | The `Diablo8Mom-<lang>` styleframe: the reminder to Mom at 20:00 and her answer, 5 s |
| `qa/styleframes8/` | Stills of each moment and silent clips of each in both languages |
| `remotion/scripts/cues8.mjs` | Writes the cue frames, the typing, the clicks and the analytic speeds for the sound and the blur (`build/cues8.<lang>.json`) |
| `scripts/audio/make_audio8.py` | The v8 score and interface sound: v7's instruments and mastering, a new chord plan, the cursor's clicks, the cues of the v8 timeline |
| `scripts/assemble8.sh` | Joins the scenes and adds the sound, per language |
| `scripts/qa8.py` | Measures the finished files, per language (`qa/measurements8-<lang>.md`) |
| `qa/report8.md` | The v8 QA report |

Compositions: `Diablo8-en` and `Diablo8-az` (30 fps), `Diablo8MB-en` and `Diablo8MB-az` (the instants of the motion
blur), and the styleframes above. Rebuild, from this folder, for each language (`en` shown):

```bash
(cd remotion && node scripts/cues8.mjs)                                   # build/cues8.en.json and cues8.az.json
python3 scripts/audio/make_audio8.py en                                   # build/audio8/en (not while a render runs)
(cd remotion && node scripts/render.mjs --film=v8 --lang=en)              # the 10 scenes O and A–I with motion blur
bash scripts/assemble8.sh en                                              # out/diablo-v8-en-*.mp4
python3 scripts/qa8.py en                                                 # qa/measurements8-en.md
```

If the motion changes, measure it again before the final renders (the English render is measured and both languages
use the schedule; each frame also gets at least the instants its fastest move needs, from `build/cues8.en.json`):

```bash
(cd remotion && node scripts/render.mjs --film=v8 --lang=en --nomb)
python3 scripts/motion_blur.py --film=v8                                  # → remotion/src/v8/shutter.ts
```

The styleframes' stills, from `remotion/`:

```bash
node scripts/stills.mjs --comp=Diablo8Frame-en --clean 18 46 58 74 140
node scripts/stills.mjs --comp=Diablo8Bank-en --clean 28 66 119
node scripts/stills.mjs --comp=Diablo8Wolt-en --clean 44 119
node scripts/stills.mjs --comp=Diablo8Mom-en --clean 50 149
```

Deliverables, for each language: `out/diablo-v8-<lang>-1080.mp4` (the master), `-nomusic.mp4` (the interface sound
only) and `-preview.mp4` (a light copy for chat).

## v9: the combined film (49 s, 16:9, English and Azerbaijani)

v9 is the combined version the owner asked for on 11 December: v8's story, words and brand, told in the film language
of the reference film (a 16:9 product launch film, studied frame by frame; none of its frames, words, interface, music
or sound are used, only the way it is made). The bull's maroon tile appears on a flat warm field and grows into the
bar; the person asks Diablo to run their Instagram shop while they sleep, and Diablo answers. "Introducing", the name
and the line come in with the music. Then three short statements in the serif, each beside the device it is about,
alternating sides: "It answers / while you sleep" beside the shop's inbox in the browser through the night, a clock
running to 07:30; "It asks / before money moves" beside the morning card, its tap and its three steps on the phone
(the refund in Birbank, the message to the customer on Instagram, the courier in Wolt); "It remembers / Mom's pills"
beside WhatsApp at 20:00, where Mom answers and a heart lands. The bar gathers into the bull for the lockup: Get
Diablo, Personal and business plans.

The look: one flat warm field from the Diablo palette (a faint grain only), Diablo's own interface solid in white and
maroon, the apps in a real dark browser window and on a real-looking phone (a metal band, a black bezel, no logo).
The interface is alive: typing dots, bubbles pushing up, counts, a touch on the phone. Music and interface sound, no
voice, and no whole-frame hits. `script/beats9.md` has the owner's choices, the reference film's language as measured,
the beats and the sound.

| File | What it is |
|---|---|
| `script/beats9.md` | The beat sheet, the look and the sound |
| `remotion/src/v9/Film9.tsx` | The film, scenes O, T, N, M, P and E: where everything is, the camera, the moves between scenes, and the motion-blur timing (`Diablo9-<lang>`, `Diablo9MB-<lang>`) |
| `remotion/src/v9/config.ts` | The timeline (`TL`) and the layout at 1920 × 1080; the sound reads the same frames |
| `remotion/src/v9/chat9.tsx` | Diablo's own interface: the bar, the bubbles, the typing dots, the reminder's card, and the tile that opens and closes the film |
| `remotion/src/v9/title9.tsx` | The name: the bull drawing itself into its tile, "Introducing", the wordmark and the line; the end card's button |
| `remotion/src/v9/statement.tsx` | The statements in the serif, each word fading and sharpening in after the one before |
| `remotion/src/v9/handset.tsx` | The real-looking phone the phone apps sit in |
| `remotion/src/v9/touch9.tsx` | Diablo's touch on the phone, moving in its cursor's arcs |
| `remotion/src/v9/copy9.ts` | The words, in English and Azerbaijani: the first answer and the statements, on top of v7's and v8's |
| `remotion/src/v9/shutter.ts` | The motion-blur schedule, written by `scripts/motion_blur.py` |
| `qa/styleframes9/` | Sixteen stills of the film, twelve in English and four in Azerbaijani |
| `remotion/scripts/cues9.mjs` | Writes the cue frames, the words typed, the clicks and taps, the layout and the analytic speeds for the sound and the blur (`build/cues9.<lang>.json`) |
| `scripts/audio/make_audio9.py` | The v9 score and interface sound: v8's instruments and mastering, a chord a bar at 120 BPM in F, the cues of the v9 timeline |
| `scripts/assemble9.sh` | Joins the scenes and adds the sound, per language |
| `scripts/qa9.py` | Measures the finished files, per language (`qa/measurements9-<lang>.md`) |
| `qa/report9.md` | The v9 QA report |

v9 draws the apps with v8's code (`remotion/src/v8/apps/`), its dark browser window (`remotion/src/v8/browser.tsx`), its
cursor and its morning card, and the film's theme and mark (`remotion/src/film/`).

Compositions: `Diablo9-en` and `Diablo9-az` (1920 × 1080, 30 fps), and `Diablo9MB-en` and `Diablo9MB-az` (the instants
of the motion blur). Rebuild, from this folder, for each language (`en` shown):

```bash
(cd remotion && node scripts/cues9.mjs)                                   # build/cues9.en.json and cues9.az.json
python3 scripts/audio/make_audio9.py en                                   # build/audio9/en (not while a render runs)
(cd remotion && node scripts/render.mjs --film=v9 --lang=en)              # the 6 scenes O T N M P E with motion blur
bash scripts/assemble9.sh en                                              # out/diablo-v9-en-*.mp4
python3 scripts/qa9.py en                                                 # qa/measurements9-en.md
```

If the motion changes, measure it again before the final renders (the English render is measured and both languages
use the schedule; each frame also gets at least the instants its fastest move needs, from `build/cues9.en.json`):

```bash
(cd remotion && node scripts/render.mjs --film=v9 --lang=en --nomb)
python3 scripts/motion_blur.py --film=v9                                  # → remotion/src/v9/shutter.ts
```

The stills, from `remotion/` (they land in `qa/stills/`):

```bash
node scripts/stills.mjs --comp=Diablo9-en --clean 70 160 270 340 471 640 760 830 920 1100 1265 1420
node scripts/stills.mjs --comp=Diablo9-az --clean 270 471 760 1265
```

Deliverables, for each language: `out/diablo-v9-<lang>-1080.mp4` (the master), `-nomusic.mp4` (the interface sound
only) and `-preview.mp4` (a light copy for chat).
