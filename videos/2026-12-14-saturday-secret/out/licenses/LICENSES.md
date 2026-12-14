# Licences and sources

**Pictures:** everything is drawn in code: the characters, sets and props in three.js (through `@remotion/three`),
the phone screens, captions and end card (with its QR code) in Remotion. There's no footage, no stock, no capture of a real page and no
AI-generated image or video. The phone shows demo data only: three invented organisations, no counts, no real people
(see `../sources.md`).

**VolunTrack logo:** VolunTrack's own 2026 logo (supplied by the team), traced to vectors for an earlier part of the
series and reused here (`remotion/src/ui/logoData.ts`). It appears on the phone's catalog header and the end card.

**Fonts:** Plus Jakarta Sans 600/700/800, latin + latin-ext, SIL Open Font License 1.1 (`OFL-PlusJakartaSans.txt`),
from the `@fontsource` package, served locally from `remotion/public/fonts/`. It is voluntrack.site's own font.

**Voices:** synthetic, made locally for this reel. No voice of a real person is copied (`../sources.md`, Voices).

| tool or model | used for | licence |
|---|---|---|
| Chatterbox Turbo, ONNX export | speaking every line, cloning the two reference voices | MIT |
| Kokoro v1.0 (82M), through `kokoro-onnx` | the son's base voice (bm_lewis) and two rhythm references for mum (af_jessica, bf_isabella) | Apache 2.0 (model), MIT (`kokoro-onnx`) |
| faster-whisper with Whisper medium | checking each take's words and finding word times for the captions | MIT |
| «Ana (Qonşunun qızı)» | mum's timbre: a designed voice made for the series, no real person | the series' own voice |

**Sound:** the score, ambience and foley are synthesized in code (`scripts/make_audio.py`, numpy and scipy). No
samples, no licensed or trending music. The `-nomusic` files leave the score out so a sound can be added in the app;
the platform's own licence covers sounds added there.

**Software:** Remotion 4 (its own licence: free for individuals and small teams, a company licence may apply to
larger companies), three.js (MIT), React Three Fiber (MIT), ffmpeg (LGPL/GPL build, used as a tool, not shipped),
`qrcode` 1.5.4 (MIT, makes the end card's QR code once; only its output is in the film), OpenCV (Apache 2.0, QA only:
reads the QR code back from the finished files). QR Code is a registered trademark of DENSO WAVE INCORPORATED.

**Consent:** none needed. No real person's face or voice is in the video, and no one was recorded.
