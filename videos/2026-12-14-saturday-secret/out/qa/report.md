# QA report

Measured by `scripts/qa.py`. Targets: H.264 High, 1080×1920, 30 fps, yuv420p, BT.709 limited range; AAC 48 kHz; faststart; −14 LUFS (±0.5) and true peak at or under −1 dBTP for the files with the score.

| file | frames | video | audio | length (picture / sound) | LUFS | true peak | faststart | size | specs |
|---|---|---|---|---|---|---|---|---|---|
| `saturday-secret-en-A.mp4` | 1232 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 305 kb/s | 41.067 s / 41.066 s | -14.0 | -1.7 dBTP | yes | 25.2 MB | pass |
| `saturday-secret-en-A-nomusic.mp4` | 1232 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 299 kb/s | 41.067 s / 41.066 s | -13.6 | -1.8 dBTP | yes | 25.2 MB | pass |
| `saturday-secret-en-B.mp4` | 1232 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 303 kb/s | 41.067 s / 41.066 s | -14.0 | -1.7 dBTP | yes | 25.0 MB | pass |
| `saturday-secret-en-B-nomusic.mp4` | 1232 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 295 kb/s | 41.067 s / 41.066 s | -13.6 | -1.7 dBTP | yes | 25.0 MB | pass |
| `saturday-secret-en-C.mp4` | 1231 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 307 kb/s | 41.033 s / 41.033 s | -14.0 | -1.8 dBTP | yes | 25.2 MB | pass |
| `saturday-secret-en-C-nomusic.mp4` | 1231 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 302 kb/s | 41.033 s / 41.033 s | -13.8 | -1.8 dBTP | yes | 25.2 MB | pass |

## Flashes (WCAG 2.3.1)

| version | frames | big luminance changes | worst flashes in any second | result |
|---|---|---|---|---|
| A | 1232 | 16 | 2 | pass |
| B | 1232 | 16 | 2 | pass |
| C | 1231 | 16 | 2 | pass |

## End card QR code

Decoded from the last frame of each file with the score; it must open https://voluntrack.site.

| version | full size | quarter size | result |
|---|---|---|---|
| A | https://voluntrack.site | https://voluntrack.site | pass |
| B | https://voluntrack.site | https://voluntrack.site | pass |
| C | https://voluntrack.site | https://voluntrack.site | pass |

Contact sheets (one frame per second): `contact-<A/B/C>.jpg`. First and last frames: `first-<A/B/C>.jpg`, `last-<A/B/C>.jpg`. Spoken words against the script: `speech-<A/B/C>.md` (`scripts/qa_speech.py`). The independent review's findings and what changed for each: `review.md`.

## Not measured here

- How it sounds: the voices' acting, the mix balance, and that nothing clips or hisses on a phone speaker and on headphones.
- How it looks in motion: continuity between shots, who holds what and where people look, and that every beat reads with the sound off.
- Whether the QR code scans from a real phone pointed at another screen.
