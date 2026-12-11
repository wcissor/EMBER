# v7 — beat sheet (33 s, 1080 × 1080, 30 fps)

The v7 film is one person's day with Diablo, inside one simple interface: a single conversation and one input bar.
Diablo watches a price for them every morning, messages them first when it drops and books only after they tap. It
writes them a small app while they watch, then takes three everyday errands off their hands. The product's three sides
(agents that keep working on their own, code written for you, an assistant that comes to you first) are never named
or shown as separate tools: they are simply what this one conversation can do.

It keeps the v4 and v6 look: the light page, white cards, maroon type, Newsreader and Geist Mono, grain, the bull. The
maroon field appears twice, briefly: when Diablo's message arrives and on the bull. There are no captions, no voice, no
step words and no labels on the picture.

Frames are the film's own (`remotion/src/v7/config.ts`, `TL`). Music: 120 BPM, a beat every 15 frames, a bar every 60.
The two whole-frame hits are 240 and 840; each lands on a tenth of a second of silence.

| Frames | Scene | What happens | Sound |
|---|---|---|---|
| 0–92 | A Ask | "Find me a flight to" types large from the first frame, drops into the bar and finishes: "Find me a flight to Lisbon under €100." Sent | Keys over a dark pad; a soft knock as the line drops; fast keys; press and whoomp |
| 92–180 | B Watch | The message rises out of the bar as a bubble. A small pill appears and unfolds into the agent's card, "Lisbon flights · every morning": a chart with a price a day, each lower (€142, €136, €121, €104) | A blip; a whoosh; a pop a day, each a step lower; a muffled kick and the arpeggio come in |
| 180–240 | C Found | Friday: €89, under the €100 line. The dot rings and the camera pushes slowly toward it | A glassy place and a bell (A5); sixteenths; a roll and a riser into silence |
| 240–315 | D Ping | Hit 1, a hard cut to the maroon field: Diablo's message drops in. "Lisbon dropped to €89." [Not now] [Book it]. A tap on Book it, and the page opens out of the button | A boom on B♭ and a two-note chime; a breakdown while it waits; a reversed cymbal; the tap drops the groove in |
| 315–420 | E Booked | Back in the conversation, the booking runs one line at a time (Seat 12A held · Paid €89 · Added to your calendar) and becomes the ticket: LHR → LIS, Sat 14:20, Seat 12A, Booked | A rising tock per line; paper; a bell (C6) |
| 420–540 | F Build | "Make us an app to split the rent." typed and sent. A card opens and the code writes itself (`rent/app.tsx`); "3 tests passed" | Keys while the clap rests; press and a smaller whoomp; one empty beat; a soft key stream under sixteenths; a tick; two bells |
| 540–630 | G App | The code card becomes the app: Rent, December, €1,200; You, Leyla and Sam at €400 each; the last share is paid | Half a beat of snare and a crash: the groove drops in again; three pops; a tock and a bell |
| 630–750 | H Errands | Three errands, each typed and sent in a breath, each rising out of the bar into its row: "Send Mom flowers on Sunday" (€45), "Pay the electricity bill" (€38), "Book the dentist for Tuesday" (10:00). Each is checked off | Keys; a click and a blip per send; a rising tock per check; a bell on the last |
| 750–840 | I One place | The camera pulls back: the whole day is one conversation. It dives back into the bar: "What's next?" and a blinking caret. The bar gathers into its button, which grows to the centre | A breakdown; a whoosh out and one in; a heartbeat; a press; a roll and a riser into silence |
| 840–990 | J Mark | Hit 2: the bull, a hard cut. It settles into the lockup with the wordmark. "Just ask. Consider it done." Get Diablo · Personal plans | A boom; F major 9; bells C–F–A on the bull, the wordmark and the tagline; the bull blinks |

## The Azerbaijani version

The same film, with its own local scenes so that it reads as made for Azerbaijan, not translated:

| Moment | English | Azerbaijani |
|---|---|---|
| The ask | Find me a flight to Lisbon under €100. | Bakıdan İstanbula 200 manatdan ucuz bilet tap. |
| The agent | Lisbon flights, every morning; €142 → €89 | İstanbul biletləri, hər səhər; 268 ₼ → 184 ₼ |
| The message | Lisbon dropped to €89. [Not now] [Book it] | İstanbul bileti 184 ₼ oldu. [Sonra] [Al] |
| The ticket | LHR → LIS, Sat 14:20, Seat 12A, Booked | GYD → IST, Şənbə 14:20, Yer 12A, Alındı |
| The app | Rent, December, €1,200: You, Leyla, Sam | Kirayə, Dekabr, 1 200 ₼: Sən, Leyla, Murad |
| The errands | Send Mom flowers on Sunday (€45); Pay the electricity bill (€38); Book the dentist for Tuesday (10:00) | Bazar günü anama gül göndər (45 ₼); İşıq pulunu ödə (38 ₼); Nənəmin dərmanlarını sifariş et (Sabah): flowers for Mum, the electricity bill, Grandma's medicines for tomorrow |
| The end card | Just ask. Consider it done. Get Diablo. Personal plans | Sən de, Diablo etsin. Diablo ilə başla. Fərdi planlar · Azərbaycan dilində |

Manat amounts are set in Newsreader, which has the ₼ sign; Geist Mono does not, so no manat amount is set in mono.

## Words on screen

Every string is in `remotion/src/v7/copy.ts`, in English and in Azerbaijani.

- Before publishing, a native speaker should check the Azerbaijani, and two claims need the owner's confirmation:
  that Diablo has personal plans, and that it works in Azerbaijani ("Fərdi planlar · Azərbaycan dilində").
- The prices, the flight, the people and the bills are made up for the film. The film carries no label saying so, at
  the brief's request; it shows how the product is used, not anyone's real data.
- None of the brief's banned words appear, and there are no exclamation marks.

## What changed from v6

- One conversation and one input bar instead of a system being built: no plan, no agents diagram, no tests list, no
  channels.
- A person and their day instead of a clinic.
- Far fewer words: no step words and no tag on the picture.
- 33 s instead of 42 s, and two whole-frame hits instead of three.
- Diablo comes to the person first (the message on the maroon field) and asks before it pays.
