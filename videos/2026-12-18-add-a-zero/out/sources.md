# «Add a zero» — sources

Every on-screen claim and string, where it comes from, and what is illustration. The site was read on
18 Dec 2026 (English, `voluntrack.site/set-language/en`) and the quotes below were checked again the same day.

## Claims

| heard and shown | source |
|---|---|
| «Anyone can write “volunteer” on a CV. And add a zero.» | The hook's premise: a CV is written by its owner, so a number on it is whatever they type. No statistic is implied |
| «On VolunTrack, you don’t write your hours.» | Our short form of the site's third step (home page, «Three steps»): «Show up — When the organisation confirms you came, the hours go on your certificate.» The hours come from the organisation's confirmation, as the site describes it. VolunTrack's own description of its product |
| «You pick a role, apply and show up.» and the on-screen list «1 Pick a role · 2 Apply · 3 Show up» | The site's three steps, word for word: «Pick a role», «Apply», «Show up» (home page) |
| «The organisation confirms you came, and the hours go on your certificate.» | The site's step 3, word for word except «When» → «and»: «When the organisation confirms you came, the hours go on your certificate.» |
| «Every certificate has its own ID.» | voluntrack.site/verify: «Every VolunTrack certificate has a unique ID starting with VT- at the bottom.» |
| «Any school can check it on voluntrack.site. Free.» | voluntrack.site/verify: «For schools and universities», «CHECK A CERTIFICATE», «Type the ID printed at the bottom of a VolunTrack certificate.», «No account needed, and checking is free.» |
| «So go on. Add a zero now.» | The dare that closes the hook's loop: next to the checked record (16 h), the added zero (160) doesn't match. A dramatisation of the check above, not a feature |
| «VolunTrack. Hours that check out.» | Our line for the end card. It rests on the verify page quoted above |
| voluntrack.site and the QR code | The live site. The QR code encodes https://voluntrack.site (made by `remotion/scripts/make_qr.mjs`, error correction M) and was read back from the last frame of both finished files on 18 Dec 2026 (`qa/report-measured.md`) |

## Illustration (not product data)

All numbers in the film are an example. They are marked on screen: «Example» on the certificate, «Example record»
on the record card.

| on screen | what it is |
|---|---|
| «30» → «300» on the CV in the hook | invented hours, to show a zero being added |
| the three roles and their hours: 4 + 6 + 6 = 16 h, «3 roles · confirmed by 3 organisations» | invented. The role types exist in the catalog (below); the hours, the confirmations and the person do not |
| «Your name» | a placeholder, no person |
| the ID «VT-00047-0019-2612-5C1D8E» | invented in the site's format (the verify field's own placeholder is «VT-00012-0022-2611-7F3A9C»). Checked on 18 Dec 2026: voluntrack.site/verify/VT-00047-0019-2612-5C1D8E answers «No certificate with this ID», so it belongs to no one (`scripts/capture_verify.js` checks this again on every capture) |
| the certificate («Certificate of volunteering», the hours, the summary line, the ID at the bottom) | drawn in code from what the site says a certificate holds (hours, roles, the organisations that confirmed them, the ID at the bottom). A real VolunTrack certificate's layout was not copied and may differ |
| the record card «Certificate found · 16 hours · 3 roles · Confirmed by 3 organisations · Example record» | drawn in code over the real page, from the verify page's own words: «You’ll see the volunteer’s name, hours, roles and the organisations that confirmed them.» It is not the site's result page: for this ID the site answers «No certificate with this ID» |
| «Checked: 16 h» on the CV in the dare | our illustration of comparing the CV with the record |
| the CV card («CV», «Volunteering», «Volunteer», «Hours») | a generic CV drawn in code, no person |

## VolunTrack's interface and look

| on screen | how it is made |
|---|---|
| the verify page | real screenshots of voluntrack.site/verify on a phone-sized viewport (432×768 at 2.5×), English, technical cookies only, the page scrolled by 80 px; the example ID typed one character per screenshot, then Check hovered and pressed (`scripts/capture_verify.js`, 18 Dec 2026). Shown at 0.84 inside a rounded window. Over it we draw the address pill «voluntrack.site/verify» (the capture has no browser bar), one marker sweep on «checking is free.», and the record card. The captures stay out of git; the script makes them again |
| the planet | drawn in code the way the site's home page draws its own (a dotted sphere, map pins, dashed paths with a paper-plane head). Not a capture. Dashed = you applied, solid blue = the organisation confirmed you came |
| the pins «Tree planting», «Translation · online», «Social support» | role types from the live catalog (7 roles on 18 Dec 2026): an environment role whose description includes tree-planting campaigns, an online humanitarian translation role, and a social support role. Only the type is shown: no organisation name, logo or description from the catalog is in the film |
| the colours, type and the light sheet with its dot grid | the site's own tokens, read from its `:root` on 18 Dec 2026 (`remotion/src/config.ts`): night #080D1C, accent #1F5BC4, bright #5B91F2, sheet #F3F7FC and the rest; red #E2382F only for the rejected zero. Plus Jakarta Sans is the site's font |
| the logo | VolunTrack's own emblem (supplied by the team), traced to vectors for an earlier part of the series (`remotion/src/logoData.ts`, the same file as in the other VolunTrack reels). On the end card it is drawn without its ring until the falling zero closes it |
| the digits and the zero | the outlines of Plus Jakarta Sans's own digits (`scripts/glyphs.py` → `remotion/src/glyphs.ts`); the camera dives through the real counter of the zero |

## Voice

One synthetic narrator, made locally and free (no paid generation, no voice of a real person). Chatterbox Turbo
(ONNX, MIT) speaks every line, with a reference clip in Kokoro's af_heart voice (Apache 2.0) made by
`scripts/voice/kokoro_refs.py`. Three seeds per line; the chosen takes are in `scripts/voice/picks.json`, picked by
`scripts/voice/eval_takes.py` (words heard, pace, closeness to the reference). L8 ends on a short laugh written into
the script as «[chuckle]». The finished file's words were checked against the script (`qa/speech.md`).

## Sound

Everything is synthesized in code (`scripts/make_audio.py`): the score (upright bass walk in D minor for the hook,
a D-major groove with kick, snap, shaker, mallets, synth bass and pad for the explanation, a bell chord at the ring),
and every foley sound (keys, caret, the zero's pop, pins, paper, marker, button press, chimes, stamp, ring snap). No
sample library, no licensed or trending music.
