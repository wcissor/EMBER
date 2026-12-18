# Licences and sources

**Pictures:** drawn in code: the characters, the office and its props in three.js (through `@remotion/three`), the POV
title, captions, phone card, the example result and the end card (with its QR code) in Remotion. There's no footage,
no stock and no AI-generated image or video. The one exception is VolunTrack's own verify page, shown as screen
captures of voluntrack.site (`../sources.md`); the captures are not in the repository.

**VolunTrack logo:** VolunTrack's own 2026 logo (supplied by the team), traced to vectors for an earlier part of the
series and reused here (`remotion/src/ui/logoData.ts`). It appears on the end card.

**Fonts:** Plus Jakarta Sans 600/700/800, latin + latin-ext, SIL Open Font License 1.1 (`OFL-PlusJakartaSans.txt`),
from the `@fontsource` package, served locally from `remotion/public/fonts/`. It is voluntrack.site's own font and
covers every Azerbaijani letter (ə, ı, İ, ö, ü, ş, ç, ğ).

**Voices:** synthetic library voices from vidIQ's voiceover tool (Abbas, Ibrahim Mammadli, Arif), used under the
account's vidIQ terms. No voice was cloned, and no real person's voice is copied (`../sources.md`, Voices). Disclose
them with the platform's AI label.

| tool or model | used for | licence |
|---|---|---|
| vidIQ voiceover (dialogue) | speaking every line | vidIQ's terms of service, paid per use |
| faster-whisper with Whisper medium | finding where each line starts and ends, word times for the captions, and the speech check | MIT |

**Sound:** the score, ambience and foley are synthesized in code (`scripts/make_audio.py`, numpy and scipy). No
samples, no licensed or trending music. The `-nomusic` file leaves the score out so a sound can be added in the app;
the platform's own licence covers sounds added there.

**Software:** Remotion 4 (its own licence: free for individuals and small teams, a company licence may apply to
larger companies), three.js (MIT), React Three Fiber (MIT), ffmpeg (LGPL/GPL build, used as a tool, not shipped),
Playwright (Apache 2.0, makes the verify page captures), `qrcode` 1.5.4 (MIT, makes the end card's QR code once; only
its output is in the film), OpenCV (Apache 2.0, QA only: reads the QR code back from the finished file). QR Code is a
registered trademark of DENSO WAVE INCORPORATED.

**Consent:** none needed. No real person's face or voice is in the video, and no one was recorded.
