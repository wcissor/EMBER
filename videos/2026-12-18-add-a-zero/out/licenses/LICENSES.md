# Licences and sources

**Pictures:** drawn in code in Remotion: the CV, the planet, the certificate, the record card, the end card (with its
QR code) and every number (the digits are Plus Jakarta Sans's own outlines). There's no footage, no stock and no
AI-generated image or video. The numbers, the name and the certificate ID are an example, marked on screen (see
`../sources.md`).

**voluntrack.site/verify:** real screenshots of VolunTrack's own public page, captured on 18 Dec 2026 for this reel
(`scripts/capture_verify.js`). They stay out of the public repo and are made again by the script.

**VolunTrack logo:** VolunTrack's own emblem (supplied by the team), traced to vectors for an earlier part of the
series and reused here (`remotion/src/logoData.ts`). It appears in the mini certificate, the certificate and the end
card.

**Fonts:** Plus Jakarta Sans 600/700/800, latin + latin-ext, SIL Open Font License 1.1 (`OFL-PlusJakartaSans.txt`),
from the `@fontsource` package, served locally from `remotion/public/fonts/`. It is voluntrack.site's own font.

**Voice:** synthetic, made locally for this reel. No voice of a real person is copied.

| tool or model | used for | licence |
|---|---|---|
| Chatterbox Turbo, ONNX export | speaking every line, in the timbre of the reference clip | MIT |
| Kokoro v1.0 (82M), through `kokoro-onnx` | the reference clip (af_heart) | Apache 2.0 (model), MIT (`kokoro-onnx`) |
| faster-whisper with Whisper medium | checking each take's words, word times for the on-screen text and captions, the final speech check | MIT |

**Sound:** the score and every sound effect are synthesized in code (`scripts/make_audio.py`, numpy and scipy). No
samples, no licensed or trending music. The `-nomusic` file leaves the score out so a sound can be added in the app;
the platform's own licence covers sounds added there.

**Software:** Remotion 4 (its own licence: free for individuals and small teams, a company licence may apply to
larger companies), React (MIT), Playwright and Chromium (Apache 2.0 and BSD-style, capture only), fontTools (MIT,
glyph export), ffmpeg (LGPL/GPL build, used as a tool, not shipped), `qrcode` 1.5.4 (MIT, makes the end card's QR
code once; only its output is in the film), OpenCV (Apache 2.0, QA only: reads the QR code back from the finished
files). QR Code is a registered trademark of DENSO WAVE INCORPORATED.

**Consent:** none needed. No real person's face, name or voice is in the video, and no one was recorded.
