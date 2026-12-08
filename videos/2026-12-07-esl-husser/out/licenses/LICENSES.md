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
| the student | Abbas (`IVMbfLv3KqUc4qDj6Yif`) | ElevenLabs Voice Library voice (as in parts 1 and 2). Not in the mix since 8 Dec 2026: every «huss» comes from the reference ad (below) |

Library voices are used under ElevenLabs' terms for the account's plan (commercial use needs a paid plan).

**The «huss» (since 8 Dec 2026):** cut from the reference ad's sound, which you supplied on 8 Dec 2026 and asked for in
place of the voiced «huss» (`scripts/voice/huss_clip.py`): in the `orig` files the calm run and the frenzy, with the
ad's music under them, and in all six files his reply and the last «huss». It's another company's work, its music may
be the trend's own audio, and there's no licence for it on file: Instagram may mute the sound or the owner may claim
it. The ad isn't in this repo, which is public; the script reads it from `footage/`, which git ignores.

**Sound effects and room tone:** original, synthesized in code in this project (`scripts/audio/sound.py`), with no
sample library.

**Consent:** none of ours to collect. No real person's face is in the video and we recorded no one: mum's voice was
designed, and the «huss» are the reference ad's own recording (above). `licenses/consent/` stays empty.
