# QA report

Measured by `scripts/qa.py` on the encoded files. Targets: H.264 High, 1080×1920, constant 30 fps, yuv420p, BT.709 limited range; AAC 48 kHz stereo; faststart; −14 LUFS (±0.5) and true peak at or under −1 dBTP.

| file | frames | video | audio | length (picture / sound) | LUFS | LRA | true peak | faststart | size | specs |
|---|---|---|---|---|---|---|---|---|---|---|
| `voluntrack-add-a-zero-en.mp4` | 936 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 301 kb/s | 31.200 s / 31.200 s | -14.0 | 2.6 LU | -1.8 dBTP | yes | 6.0 MB | pass |
| `voluntrack-add-a-zero-en-nomusic.mp4` | 936 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 254 kb/s | 31.200 s / 31.200 s | -13.9 | 2.9 LU | -1.8 dBTP | yes | 5.9 MB | pass |

Loudness of the master: pass (-14.0 LUFS, -1.8 dBTP). The no-music file keeps the master's gains and measures -13.9 LUFS, -1.8 dBTP (pass): without the score, the loudness gate leaves out the quiet gaps between lines, so it reads about the same as the master.

## Flashes (WCAG 2.3.1)

936 frames; big luminance changes (a quarter of the frame or more) at frames 136, 137, 138, 139, 484, 792; worst flashes in any second: 1 (pass).

## Colour after encoding

Night background read back from the master: #060B1A (site token #080D1C, largest channel error 2: pass).

## End card QR code

Decoded from the last frame; it must open https://voluntrack.site. Full size: https://voluntrack.site; quarter size: https://voluntrack.site (pass).

Contact sheet (one frame per second): `contact.jpg`. First and last frames: `first.jpg`, `last.jpg` (kept local: they show the site capture). Spoken words against the script: `speech.md` (`scripts/qa_speech.py`).
