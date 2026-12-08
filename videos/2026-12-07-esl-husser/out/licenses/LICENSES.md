# Licences and sources

**Pictures:** everything is drawn in code (Remotion and SVG). There's no footage, no stock, no capture of a real page and
no AI-generated image or video. The laptop screens are drawn in code to match voluntrack.site's Azerbaijani interface,
with demo data only: four invented organisations, no counts, no real people (see `../sources.md`).

**VolunTrack logo:** VolunTrack's own 2026 logo (supplied by the team), traced to vectors for part 1 and reused here
(`remotion/src/huss/logoData.ts`). It appears on the end card only.

**QR code:** encodes https://voluntrack.site (error correction M). It was made with the `qrcode` package (MIT) for
«Qonşunun oğlu» and reused here as an SVG path (`remotion/src/huss/qr.ts`). It is drawn on the end card, navy on white,
with the URL under it.

**Fonts:** both under the SIL Open Font License 1.1, from the `@fontsource` packages, served locally from
`remotion/public/fonts/`:

| font | used for | licence |
|---|---|---|
| Plus Jakarta Sans 600/700/800, latin + latin-ext | every label, the laptop's interface, the end card | `OFL-PlusJakartaSans.txt` |
| Instrument Serif Italic, latin | the «huss» sticker only | `OFL-InstrumentSerif.txt` |

**Voices (ElevenLabs, Eleven v3, Azerbaijani):**

| character | voice | type |
|---|---|---|
| Ana (mum) | "Ana (Qonşunun qızı)" (`bDw1r0j3ONDv091JeHMt`) | made with Voice Design in the account for «Qonşunun qızı»; no real person |
| the student | Abbas (`IVMbfLv3KqUc4qDj6Yif`) | ElevenLabs Voice Library voice (as in parts 1 and 2) |

Library voices are used under ElevenLabs' terms for the account's plan (commercial use needs a paid plan).

**Sound effects and room tone:** original, synthesized in code in this project (`scripts/audio/sound.py`). There's no
music, no sample library, and neither the trending sound nor the reference ad's sound is in any file.

**Consent:** none needed. No real person's face or voice is in the video, so `licenses/consent/` stays empty.
